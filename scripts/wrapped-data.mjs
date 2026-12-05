// Builds dist/wrapped/data.json from public GitHub data. Run: npm run wrapped-data [-- user year]
// With GITHUB_TOKEN set, commits are attributed per repo; private repos are always left out.
import {writeFile} from 'node:fs/promises';
const user=process.argv[2]||'IbaadGEO';
const year=Number(process.argv[3]||new Date().getUTCFullYear());
const token=process.env.GITHUB_TOKEN;
const headers={'User-Agent':'portfolio-wrapped','Accept':'application/vnd.github+json',...(token&&{Authorization:`Bearer ${token}`})};
const get=async(url,opts={})=>{const r=await fetch(url,{headers,...opts});if(!r.ok)throw new Error(`${r.status} ${url}`);return r;};

// The public calendar is what visitors to the profile see, so it is the source of every count.
const html=await (await get(`https://github.com/users/${user}/contributions?from=${year}-01-01&to=${year}-12-31`)).text();
const tips=new Map([...html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)</g)].map(m=>[m[1],m[2]]));
const today=new Date().toISOString().slice(0,10);
const days=[...html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*id="([^"]+)"/g)]
  .map(([,date,id])=>({date,count:Number((tips.get(id)||'').match(/^(\d+)/)?.[1]||0)}))
  .filter(d=>d.date.startsWith(String(year))&&d.date<=today)
  .sort((a,b)=>a.date.localeCompare(b.date));
if(days.length<28)throw new Error(`Calendar parse found only ${days.length} days; GitHub may have changed its markup.`);

const profile=await (await get(`https://api.github.com/users/${user}`)).json();
let languages=[],topRepo=null,split=null;
if(token){
  const query=`query($u:String!,$f:DateTime!,$t:DateTime!){user(login:$u){contributionsCollection(from:$f,to:$t){
    commitContributionsByRepository(maxRepositories:50){repository{name isPrivate primaryLanguage{name color}}contributions{totalCount}}
    pullRequestContributionsByRepository(maxRepositories:50){repository{isPrivate}contributions{totalCount}}
    pullRequestReviewContributionsByRepository(maxRepositories:50){repository{isPrivate}contributions{totalCount}}}}}`;
  const body=JSON.stringify({query,variables:{u:user,f:`${year}-01-01T00:00:00Z`,t:`${year}-12-31T23:59:59Z`}});
  const res=await (await get('https://api.github.com/graphql',{method:'POST',body})).json();
  if(res.errors)throw new Error(JSON.stringify(res.errors));
  const c=res.data.user.contributionsCollection;
  const pub=list=>list.filter(x=>!x.repository.isPrivate);
  const sum=list=>pub(list).reduce((s,x)=>s+x.contributions.totalCount,0);
  const commits=pub(c.commitContributionsByRepository);
  const byLang=new Map();
  for(const x of commits){const l=x.repository.primaryLanguage;if(!l)continue;const e=byLang.get(l.name)||{name:l.name,color:l.color,count:0};e.count+=x.contributions.totalCount;byLang.set(l.name,e);}
  languages=[...byLang.values()];
  topRepo=commits.sort((a,b)=>b.contributions.totalCount-a.contributions.totalCount)[0]?.repository.name||null;
  split={commits:sum(c.commitContributionsByRepository),prs:sum(c.pullRequestContributionsByRepository),reviews:sum(c.pullRequestReviewContributionsByRepository)};
}else{
  // shortcut: without a token, languages are counted by own repos pushed this year, not by commits.
  const repos=await (await get(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`)).json();
  const byLang=new Map();
  for(const r of repos.filter(r=>!r.fork&&r.language&&r.pushed_at.startsWith(String(year)))){const e=byLang.get(r.language)||{name:r.language,color:null,count:0};e.count++;byLang.set(r.language,e);}
  languages=[...byLang.values()];
  topRepo=repos.find(r=>!r.fork&&r.pushed_at.startsWith(String(year)))?.name||null;
}
const langTotal=languages.reduce((s,l)=>s+l.count,0)||1;
languages=languages.sort((a,b)=>b.count-a.count).slice(0,3).map(l=>({name:l.name,color:l.color,share:Math.round(100*l.count/langTotal)}));

const data={user:profile.login,name:profile.name||profile.login,avatar:profile.avatar_url,year,through:days.at(-1).date,days,languages,topRepo,split,languageBasis:token?'commits':'repos'};
await writeFile(new URL('../dist/wrapped/data.json',import.meta.url),JSON.stringify(data)+'\n');
console.log(`Wrote ${days.length} days, ${days.reduce((s,d)=>s+d.count,0)} contributions, languages: ${languages.map(l=>l.name).join(', ')||'none'}.`);
