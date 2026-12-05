// Everything except languages comes from the calendar's daily counts.
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const WEEKDAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const weekday=date=>(new Date(date+'T00:00:00Z').getUTCDay()+6)%7;

export function yearStats(days){
  const total=days.reduce((s,d)=>s+d.count,0);
  const active=days.filter(d=>d.count>0).length;
  let streak={length:0,start:null,end:null},run=0;
  days.forEach((d,i)=>{
    const next=i>0&&Date.parse(d.date)-Date.parse(days[i-1].date)===864e5;
    run=d.count>0?(next?run+1:1):0;
    if(run>streak.length)streak={length:run,start:days[i-run+1].date,end:d.date};
  });
  const bestDay=days.reduce((b,d)=>d.count>b.count?d:b,{date:null,count:0});
  const weekdays=Array(7).fill(0),months=Array(12).fill(0),weeks=new Map();
  for(const d of days){
    const w=weekday(d.date);
    weekdays[w]+=d.count;
    months[Number(d.date.slice(5,7))-1]+=d.count;
    const monday=new Date(Date.parse(d.date+'T00:00:00Z')-w*864e5).toISOString().slice(0,10);
    weeks.set(monday,(weeks.get(monday)||0)+d.count);
  }
  const top=arr=>arr.indexOf(Math.max(...arr));
  const [bestWeekStart,bestWeekCount]=[...weeks].reduce((b,w)=>w[1]>b[1]?w:b,[null,0]);
  return{
    total,active,share:days.length?active/days.length:0,streak,bestDay,weekdays,
    bestWeekday:WEEKDAYS[top(weekdays)],
    bestMonth:{name:MONTHS[top(months)],count:Math.max(...months)},
    bestWeek:{start:bestWeekStart,count:bestWeekCount},
  };
}

export const shortDate=date=>date?new Date(date+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}):'';
