export const palette = [
  ['#ff4fa3','#fff'],['#ff7a2e','#fff'],['#ffd23f','#15151f'],['#3fe0a8','#064b37'],['#38b6ff','#fff'],['#a77bff','#fff'],['#ff4646','#fff'],['#c8f03c','#15151f'],['#f4f2f8','#17171f'],['#17171f','#fff']
];
const repo = name => `https://github.com/IbaadGEO/${name}`;
export const stories = {
  projects:{legend:'P',color:0,kicker:'P · Projects',title:'Selected work',text:'Earth science, interactive maps and machine learning. Pick a project to explore.',links:[['GeoHand',repo('geohand')],['Trishuli Flood Trace',repo('trishuli-flood-trace')],['ECG Arrhythmia CNN',repo('ecg-arrhythmia-cnn')],['HoloHand',repo('HoloHand-Gesture-Agent-3D')]]},
  origin:{legend:'O',color:1,kicker:'O · Origin',title:'Learning from the Earth',text:'My geology degree at Leicester brings together field observations, scientific computing and data analysis. I’m interested in natural hazards and how we explain complex evidence.',links:[['About me on GitHub','https://github.com/IbaadGEO']]},
  results:{legend:'R',color:2,kicker:'R · Research',title:'Seismic risk at Cambridge',text:'During my NERC-funded Cambridge placement (July–September 2026), I used Python to investigate how earthquake-depth assumptions affect seismic risk in Türkiye.',links:[['Explore my background','https://github.com/IbaadGEO']]},
  toolkit:{legend:'T',color:3,kicker:'T · Toolkit',title:'Tools for the question',text:'Python, GIS, JavaScript and machine learning — chosen to help understand data and communicate what it shows.'},
  featured:{legend:'F',color:4,kicker:'F · Featured',title:'Meet GeoHand',text:'Explore Earth’s interior through hand gestures, seismic evidence and guided learning. Hand tracking builds on Tuba Khan’s HoloHand.',links:[['Try GeoHand','https://geohand-theta.vercel.app'],['View source',repo('geohand')]]},
  open:{legend:'O',color:5,kicker:'O · Open',title:'Let’s connect',text:'Have a question about geology, maps or a project? I’d love to hear from you.',links:[['Email me','mailto:ibaad.sidik1@gmail.com'],['LinkedIn','https://www.linkedin.com/in/ibaadsidik/']]},
  lab:{legend:'L',color:0,kicker:'L · Lab',title:'Learning by building',text:'An ECG classifier and explorer: experimenting with PyTorch, unseen-patient evaluation and clear explanations. A learning project, not a medical device.',links:[['Open the explorer','https://ecg-beat-explorer.streamlit.app'],['View source',repo('ecg-arrhythmia-cnn')]]},
  ideas:{legend:'I',color:8,kicker:'I · Ideas',title:'Make the evidence visible',text:'Trishuli Flood Trace brings published evidence into a 3D map, distinguishing observations from estimated flood timing.',links:[['Explore the map','https://trishuli-flood-trace.vercel.app'],['View source',repo('trishuli-flood-trace')]]},
  contact:{legend:'O',color:1,kicker:'O · Outreach',title:'Say hello',text:'Always happy to talk faults, maps, fieldwork and ideas worth exploring.',links:[['ibaad.sidik1@gmail.com','mailto:ibaad.sidik1@gmail.com'],['Connect on LinkedIn','https://www.linkedin.com/in/ibaadsidik/']]},
  status:{legend:'✓',color:7,kicker:'Status',title:'Open to conversations',text:'Geology, data or a new collaboration — let’s start a conversation.',links:[['Email Ibaad','mailto:ibaad.sidik1@gmail.com']]},
  about:{legend:'AI',color:8,kicker:'About · Ibaad Sidik',title:'A geologist who builds',text:'I’m Ibaad, a 3rd Year Geologist at the University of Leicester. My interests connect natural hazards, GIS and programming—from seismic-risk research at Cambridge to interactive projects that make complex evidence easier to explore.',links:[['Meet me on LinkedIn','https://www.linkedin.com/in/ibaadsidik/']]},
  process:{legend:'gear',icon:true,color:2,kicker:'Process',title:'Question. Build. Check.',text:'Start with a question, follow the evidence, build something useful and test its limits. Keep observations separate from assumptions.'},
  outreach:{legend:'@',color:8,kicker:'Contact',title:'Let’s talk',text:'Reach me at ibaad.sidik1@gmail.com, or connect with me on LinkedIn.',links:[['Send an email','mailto:ibaad.sidik1@gmail.com'],['LinkedIn','https://www.linkedin.com/in/ibaadsidik/']]},
  python:{legend:'Py',color:2,kicker:'Toolkit · Python',title:'Make the data speak',text:'Python, pandas and NumPy for processing data, exploring patterns and building reproducible analysis.'},
  gis:{legend:'GIS',color:3,kicker:'Coursework · GIS',title:'Valmeyer flood relocation',text:'My Valmeyer coursework used ArcGIS Pro to compare terrain and parcels through elevation, slope and proximity analysis, bringing the results together in a file geodatabase.'},
  ml:{legend:'ML',color:5,kicker:'Toolkit · Machine learning',title:'Learn, test, explain',text:'PyTorch and scikit-learn for learning from data — with careful evaluation and visible limitations.',links:[['Explore the ECG project',repo('ecg-arrhythmia-cnn')]]},
  three:{legend:'3D',color:4,kicker:'Toolkit · Three.js',title:'Ideas in three dimensions',text:'Interactive models make Earth’s layers something you can explore. Three.js powers GeoHand’s 3D experience.',links:[['Try GeoHand','https://geohand-theta.vercel.app']]},
  js:{legend:'JS',color:2,kicker:'Toolkit · JavaScript',title:'Bring an idea to life',text:'The interaction behind my web projects, from an explorable Earth to this little ball of keys.'},
  css:{legend:'CSS',color:4,kicker:'Toolkit · CSS',title:'This whole ball is CSS',text:'Real HTML keycaps, CSS 3D transforms and a little vanilla JavaScript. No WebGL, no rendered ball image.'},
  field:{legend:'field',icon:true,color:7,kicker:'Geology · Fieldwork',title:'Fieldwork and leadership',text:'I led groups during 17 days of fieldwork in Arran and Almería, combining stratigraphic logs and structural measurements into geological maps and cross-sections.'},
  data:{legend:'Data',color:8,kicker:'Coursework · Geochemistry',title:'From core to cross-plot',text:'For my Brent Group pXRF coursework, I quality-checked geochemical data and interpreted mineral phases using cross-plots and depth profiles. The technical report was awarded 77/100 (First Class).'},
  energy:{legend:'bolt',icon:true,color:1,kicker:'Coursework · Energy',title:'Geothermal energy',text:'A group project examining geothermal generation, development constraints and induced seismicity. I created the 16-slide presentation and scripts for our six-person group, and presented to the geology cohort.'},
  holohand:{legend:'hand',icon:true,color:1,kicker:'Lab · HoloHand',title:'Aiming for better gestures',text:'My fork of Tuba Khan’s HoloHand adds gesture testing, reliability fixes and an Earth’s Interior model. Original project by Tuba Khan.',links:[['Try the fork','https://holohand-earth.vercel.app'],['Source & credits',repo('HoloHand-Gesture-Agent-3D')]]}
};
export const rings = [[0,16],[21,15],[-21,15],[42,12],[-42,12],[63,7],[-63,7],[82,3],[-82,3]];
export const frontIds=['projects','origin','results','toolkit','featured','open','lab','ideas','contact'];
export function makeKeys(){
  const keys=[];
  for(const [lat,count] of rings){
    for(let i=0;i<count;i++){
      const lon=(i-count/2)*360/count;
      keys.push({lat,lon,twist:Math.sin(keys.length*17.3)*5,depth:Math.sin(keys.length*8.7)*7,color:(keys.length*7+3)%palette.length});
    }
  }
  // Preserve the ring spacing so the front letters form two continuous rows.
  const assign=(id,lat,lon)=>{
    const key=keys.find(k=>k.lat===lat&&Math.abs(k.lon-lon)<.01);
    if(!key)throw new Error(`Missing position for ${id}`);
    Object.assign(key,stories[id],{id,twist:0});
  };
  ['projects','origin','results','toolkit'].forEach((id,i)=>assign(id,21,-36+i*24));
  ['featured','open','lab','ideas','contact'].forEach((id,i)=>assign(id,0,-45+i*22.5));
  // This ring shares the staggered ±12° positions; the status sits just below the word.
  assign('status',-21,-12);assign('about',42,-30);assign('process',42,30);assign('outreach',-21,36);
  const extra=['python','gis','ml','three','js','css','field','data','holohand','energy'];
  const positions=[[42,0],[21,-60],[21,60],[-21,-36],[0,-67.5],[0,67.5],[-42,0],[-42,30],[-21,12],[-42,-30]];
  extra.forEach((id,i)=>assign(id,...positions[i]));
  const filler=['NumPy','HTML','{ }','SAC','Git','QGIS','cube','pen','search','bolt','shield','folder','heart','compass','</>'];
  keys.forEach((key,i)=>{
    if(key.id)return;
    const legend=filler[i%filler.length];
    Object.assign(key,{id:`key-${i}`,legend,icon:['cube','pen','search','bolt','shield','folder','heart','compass'].includes(legend),glass:i%19===0,kicker:'Explore · Geology, data & code',title:'A curious mind',text:'Every project starts with a question. Explore my public work to see what I’m building and learning.',links:[['Public projects','https://github.com/IbaadGEO?tab=repositories']]});
  });
  return keys;
}
export function facing(lat,lon,x,y){
  const rad=Math.PI/180;
  const nx=Math.sin(lon*rad)*Math.cos(lat*rad),ny=-Math.sin(lat*rad),nz=Math.cos(lon*rad)*Math.cos(lat*rad);
  const z=-Math.sin(y*rad)*nx+Math.cos(y*rad)*nz;
  return Math.sin(x*rad)*ny+Math.cos(x*rad)*z;
}
