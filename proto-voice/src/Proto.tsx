import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../proto/src/fonts.css';

export type Cfg={id:string;family:string;slug:string;name:string;color:string;hook:string;every:string[];hero:string;heroLabel:string;rows:[string,string,string][];voice:number;lines:string[];bounds:number[];endAt:number};
export const CFGS:Cfg[]=[
{id:'f1-cleaning',family:'F1',slug:'cleaning-business-tracker',name:'Cleaning Business Tracker',color:'#0F766E',hook:'Three houses today — which one paid you?',every:['Every visit','every invoice','every payment'],hero:'$540',heroLabel:'still unpaid',rows:[['January · 5 jobs','$820','PAID'],['February · 7 jobs','$1,395','PAID'],['March · 16 jobs','$2,605','PAID'],['Unpaid balance','$540','DUE']],voice:12.29,lines:["Before: three houses today — who paid?", "Sticky notes. Texts. Guesswork.", "After: every visit, invoice, payment — one page.", "Even the $540 still unpaid.", "Cleaning Business Tracker — $24 once. Link in bio."],bounds:[0, 0.2129, 0.3027, 0.5271, 0.7066],endAt:0.7066},
{id:'f2-airbnb',family:'F2',slug:'airbnb-host-finance-tracker',name:'Airbnb Host Finance Tracker',color:'#E11D48',hook:'Your calendar is full — so where did the money go?',every:['Every booking','every fee','every cleaning cost'],hero:'$18,997.92',heroLabel:'total payouts · 144 nights',rows:[['Blue Ridge Cabin · 74 nights','$10,733.45','PAID'],['Downtown Loft · 70 nights','$8,264.47','PAID'],['Gross income · 40 stays','$22,138','BOOKED']],voice:14.87,lines:["Ping! “Did my payment go through?”", "Ping! “Cleaning fee looks different?”", "Calendar full… where did the money go?", "Every booking, fee, cleaning cost — one tracker.", "Airbnb Host Finance Tracker — $24 once. Link in bio."],bounds:[0, 0.1368, 0.243, 0.4556, 0.7106],endAt:0.7106},
{id:'f3-food-truck',family:'F3',slug:'food-truck-finance-tracker',name:'Food Truck Finance Tracker',color:'#C2410C',hook:'Your truck sold out — but did you actually profit?',every:['Every menu item','every cost','every margin'],hero:'$11,418',heroLabel:'net profit · Jan–Jun',rows:[['Chips & Salsa · 1,123 sold','$4,492',''],['Agua Fresca · 1,262 sold','$4,417',''],['Baja Fish Taco · 1,025 sold','$4,612.50',''],['Food cost','28.5%','']],voice:13.99,lines:["Receipt time!", "Chips & Salsa … $4,492", "Agua Fresca … $4,417", "Food cost … 28.5%", "Net profit … $11,418", "Food Truck Finance Tracker — $24 once. Link in bio."],bounds:[0, 0.0552, 0.2371, 0.3962, 0.5326, 0.6917],endAt:0.6917},
{id:'f4-landlord',family:'F4',slug:'small-landlord-rental-tracker',name:'Small Landlord Rental Tracker',color:'#256B42',hook:'Rent due Friday — do you know who still owes you?',every:['Every unit','every lease','every late fee'],hero:'$1,350',heroLabel:'overdue · Oak Ave',rows:[['Maple St','$2,400','PAID'],['Oak Ave','$1,350','OVERDUE'],['Rent collected','$21,150','OF $22,500']],voice:15.19,lines:["Look at this column.", "Maple St — paid, $2,400.", "Oak Ave — $1,350 overdue.", "Rent due Friday. Now you know who owes you.", "Small Landlord Rental Tracker — $24 once. Link in bio."],bounds:[0, 0.1006, 0.2608, 0.4439, 0.6957],endAt:0.6957},
{id:'f5-daycare',family:'F5',slug:'home-daycare-finance-tracker',name:'Home Daycare Finance Tracker',color:'#6D28D9',hook:'Ten kids, ten different payment days — losing track?',every:['Every family','every rate','every week'],hero:'$50,400',heroLabel:'tuition billed',rows:[['January · 148 days','$8,400','BILLED'],['February · 151 days','$8,400','BILLED'],['March · 170 days','$8,400','BILLED'],['April · 172 days','$8,400','BILLED']],voice:16.43,lines:["Monday, one family pays.", "Tuesday, another.", "Ten kids, ten payment days… a lot to hold.", "Every family, rate, week — one gentle page.", "Home Daycare Finance Tracker — $24 once. Link in bio."],bounds:[0, 0.0961, 0.14, 0.4471, 0.7104],endAt:0.7104},
{id:'f6-trainer',family:'F6',slug:'personal-trainer-business-tracker',name:'Personal Trainer Business Tracker',color:'#4D7C0F',hook:'Five clients, three no-shows — who owes you what?',every:['Every package','every session','every balance'],hero:'$5,213',heroLabel:'revenue tracked',rows:[['January','−$8.80','LOSS'],['February','$237','PROFIT'],['March','$213','PROFIT'],['April','$212.80','PROFIT']],voice:10.79,lines:["Three no-shows!", "Five clients. Who owes you?", "Stop guessing.", "January: loss. February: profit.", "Every package. Session. Balance.", "Personal Trainer Business Tracker — $24 once. Link in bio. Go!"],bounds:[0, 0.066, 0.2001, 0.2537, 0.4146, 0.6023],endAt:0.6023},
{id:'f7-divorce',family:'F7',slug:'divorce-finance-tracker',name:'Divorce Finance Tracker',color:'#1E3A5F',hook:"Splitting everything — do you know what you'll actually keep?",every:['Every account','every debt','every split'],hero:'$438,300',heroLabel:'net marital estate',rows:[['Your share · 55%','$241,065',''],['Legal costs billed','$6,610',''],['Scenario A · pay','$78,935',''],['Scenario C · get','$102,465','']],voice:16.09,lines:["What will you actually keep?", "The estate: $438,300.", "Your 55% share: $241,065.", "Every account. Debt. Split. Clear.", "Divorce Finance Tracker — $24 once. Link in bio."],bounds:[0, 0.1265, 0.3387, 0.5509, 0.716],endAt:0.716},
{id:'f8-trucker',family:'F8',slug:'owner-operator-trucker-finance-tracker',name:'Owner-Operator Trucker Finance Tracker',color:'#0369A1',hook:'Fuel, tolls, repairs — is this run even worth it?',every:['Every expense','every settlement','every mile'],hero:'$65,130',heroLabel:'revenue · 90 loads',rows:[['Fuel','−$16,972.40','LOGGED'],['Fixed costs','−$28,650','LOGGED'],['Maintenance','−$4,785','LOGGED'],['Miles','28,935','LOGGED']],voice:16.55,lines:["Night log.", "Fuel … −$16,972", "Fixed costs … −$28,650", "90 loads · 28,935 miles", "Revenue … $65,130", "Owner-Operator Trucker Finance Tracker — $24 once. Link in bio."],bounds:[0, 0.0534, 0.2108, 0.3908, 0.5707, 0.7057],endAt:0.7057},
];
const M='Montserrat, sans-serif';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const useT=()=>{const f=useCurrentFrame();const {durationInFrames}=useVideoConfig();return {f,t:f/durationInFrames,dur:durationInFrames};};
const pop=(f:number,at:number,damp=14)=>spring({frame:f-at,fps:30,config:{damping:damp,stiffness:160,mass:0.8}});
const fade=(f:number,at:number,len=12)=>interpolate(f,[at,at+len],[0,1],clamp);
const Grain=({dark=false}:{dark?:boolean})=>(<AbsoluteFill style={{opacity:dark?0.16:0.1,mixBlendMode:'overlay',backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`}}/>);
const Brand=({light:lightProp=false,endAt=0.79}:{light?:boolean;endAt?:number})=>{const {t}=useT();const light=lightProp||t>endAt;return (<div style={{position:'absolute',top:54,left:0,right:0,display:'flex',justifyContent:'center',alignItems:'center',gap:14,zIndex:50}}>
<Img src={staticFile('logo.png')} style={{width:52,height:52}}/><div style={{fontFamily:M,fontWeight:800,fontSize:30,letterSpacing:2,color:light?'#FDFBF6':'#173D28'}}>BENESSERE OFFICIAL</div></div>);};
const Caption=({c,light=false}:{c:Cfg;light?:boolean})=>{const {f,t,dur}=useT();
 const lines=c.lines;const bounds=c.bounds;let i=0;bounds.forEach((b,j)=>{if(t>=b)i=j;});
 const at=bounds[i]*dur;const s=pop(f,at,16);
 return <div style={{position:'absolute',left:64,right:120,bottom:150,zIndex:60,textAlign:'center',transform:`scale(${0.92+0.08*Math.min(s,1)})`,opacity:fade(f,at,6)}}>
 <span style={{fontFamily:M,fontWeight:800,fontSize:i===0?44:40,lineHeight:1.15,color:light?'#fff':'#14231A',background:light?'rgba(0,0,0,0.45)':'rgba(253,251,246,0.88)',padding:'10px 22px',borderRadius:18,boxDecorationBreak:'clone',WebkitBoxDecorationBreak:'clone'}}>{lines[i]}</span></div>;};
const EndCard=({c,font=M}:{c:Cfg;font?:string})=>{const {f,dur}=useT();const at=dur*c.endAt;const s=pop(f,at,15);
 if(f<at-2)return null;
 return <AbsoluteFill style={{zIndex:40,alignItems:'center',justifyContent:'center',background:`linear-gradient(160deg, ${c.color}, #101812 130%)`,opacity:fade(f,at,10)}}>
 <div style={{transform:`scale(${0.85+0.15*Math.min(s,1.05)}) translateY(${(1-Math.min(s,1))*40}px)`,textAlign:'center',padding:'0 80px'}}>
 <Img src={staticFile('logo.png')} style={{width:150,height:150,margin:'0 auto'}}/>
 <div style={{fontFamily:M,fontWeight:800,letterSpacing:3,color:'#FDFBF6',fontSize:30,marginTop:10}}>BENESSERE OFFICIAL</div>
 <div style={{fontFamily:font,fontWeight:800,color:'#fff',fontSize:64,lineHeight:1.08,marginTop:44}}>{c.name}</div>
 <div style={{display:'inline-block',marginTop:40,background:'#FDFBF6',color:c.color,fontFamily:M,fontWeight:900,fontSize:52,padding:'16px 44px',borderRadius:999,transform:'rotate(-2deg)'}}>$24 once</div>
 <div style={{fontFamily:M,fontWeight:700,color:'#FDFBF6',fontSize:40,marginTop:38}}>Link in bio</div></div></AbsoluteFill>;};
const Rows=({c,dark=false,mono=false,start=0.4}:{c:Cfg;dark?:boolean;mono?:boolean;start?:number})=>{const {f,dur}=useT();
 return <div style={{display:'flex',flexDirection:'column',gap:18}}>{c.rows.map((r,i)=>{const at=dur*(start+i*0.055);const s=pop(f,at);
 return <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:20,background:dark?'rgba(255,255,255,0.07)':'#fff',borderRadius:20,padding:'24px 30px',boxShadow:'0 18px 40px rgba(20,30,20,0.14)',opacity:fade(f,at,8),transform:`translateY(${(1-Math.min(s,1))*46}px) scale(${0.96+0.04*Math.min(s,1)})`}}>
 <div style={{fontFamily:mono?'JetBrains Mono':M,fontWeight:700,fontSize:33,color:dark?'#E8EEF2':'#22301F'}}>{r[0]}</div>
 <div style={{textAlign:'right'}}><div style={{fontFamily:mono?'JetBrains Mono':M,fontWeight:900,fontSize:38,color:dark?'#7ED957':c.color,whiteSpace:'nowrap'}}>{r[1]}</div>
 {r[2]?<div style={{fontFamily:M,fontWeight:800,fontSize:22,letterSpacing:2,color:r[2]==='OVERDUE'||r[2]==='DUE'||r[2]==='LOSS'?'#D92D20':'#2E7D4F'}}>{r[2]}</div>:null}</div></div>;})}</div>;};
const Hook=({c,light=false,size=76}:{c:Cfg;light?:boolean;size?:number})=>{const {f}=useT();const s=pop(f,2,13);
 return <div style={{fontFamily:M,fontWeight:900,fontSize:size,lineHeight:1.08,letterSpacing:-1,color:light?'#fff':'#14231A',textAlign:'center',transform:`scale(${0.8+0.2*Math.min(s,1.04)})`,opacity:fade(f,0,5)}}>{c.hook}</div>;};

/* F1 Split-Screen */
const F1=({c}:{c:Cfg})=>{const {f,t,dur}=useT();const split=interpolate(t,[0.24,0.62],[62,16],clamp);
 const mess=['House 1 — paid?','House 2 — cash?','House 3 — ???','Invoice #41','OVERDUE','Text: sent it ✓?'];
 return <AbsoluteFill style={{background:'#E9E4D8',fontFamily:M}}><Brand endAt={c.endAt}/>
 <div style={{position:'absolute',top:0,left:0,right:0,height:`${split}%`,background:'linear-gradient(180deg,#D8D2C2,#CFC7B2)',overflow:'hidden'}}>
 {mess.map((m,i)=>{const s=pop(f,2+i*4);return <div key={i} style={{position:'absolute',left:60+(i%2)*460,top:430+Math.floor(i/2)*195,transform:`rotate(${[-6,4,-3,5,-8,3][i]}deg) scale(${Math.min(s,1)})`,background:i===4?'#F6D7D2':'#FFF8DC',padding:'26px 34px',borderRadius:8,fontWeight:800,fontSize:36,color:i===4?'#B42318':'#5A5340',boxShadow:'0 16px 34px rgba(0,0,0,0.18)',opacity:fade(f,2+i*4,6)}}>{m}</div>;})}
 <div style={{position:'absolute',top:150,left:64,right:64,zIndex:5}}><Hook c={c} size={68}/></div>
 <div style={{position:'absolute',top:120,right:56,background:'#B42318',color:'#fff',fontWeight:900,fontSize:30,padding:'10px 22px',borderRadius:999}}>$540 unpaid</div></div>
 <div style={{position:'absolute',top:`${split}%`,left:0,right:0,bottom:0,background:`linear-gradient(180deg,#FDFBF6,#E7F2EC)`,padding:'70px 64px 0',boxShadow:'0 -18px 50px rgba(0,0,0,0.22)'}}>
 <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><div style={{fontWeight:900,letterSpacing:3,color:c.color,fontSize:30}}>AFTER · ONE PAGE</div>
 <div style={{background:'#2E7D4F',color:'#fff',fontWeight:900,fontSize:30,padding:'10px 22px',borderRadius:999,opacity:fade(f,dur*0.6,10)}}>$0 hidden</div></div>
 <div style={{marginTop:34}}><Rows c={c} start={0.34}/></div></div>
 <Grain/><Caption c={c}/><EndCard c={c}/></AbsoluteFill>;};

/* F2 Chat Story */
const F2=({c}:{c:Cfg})=>{const {f,t,dur}=useT();
 const msgs:[string,boolean][]=[['Hi! Did my payment go through?',false],['The cabin was amazing!',false],['Cleaning fee looks different?',false],['Can you send the total?',false]];
 const cardAt=dur*0.4;const cs=pop(f,cardAt,14);
 return <AbsoluteFill style={{background:'linear-gradient(180deg,#ECEFF1,#DDE3E6)',fontFamily:M}}><Brand endAt={c.endAt}/>
 <div style={{position:'absolute',top:150,left:64,right:64,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
 <div style={{fontWeight:900,fontSize:38,color:'#263238'}}>Guests</div>
 <div style={{background:c.color,color:'#fff',fontWeight:900,fontSize:30,padding:'8px 24px',borderRadius:999,transform:`scale(${1+0.12*Math.sin(f/6)*(t<0.4?1:0)})`}}>{t<0.4?'4 unread':'sorted ✓'}</div></div>
 <div style={{position:'absolute',top:250,left:64,right:64,display:'flex',flexDirection:'column',gap:22,opacity:interpolate(t,[0.4,0.55],[1,0.25],clamp),transform:`scale(${interpolate(t,[0.4,0.6],[1,0.94],clamp)})`}}>
 {msgs.map((m,i)=>{const at=2+i*dur*0.052;const s=pop(f,at,11);return <div key={i} style={{alignSelf:'flex-start',maxWidth:'82%',background:'#fff',borderRadius:'30px 30px 30px 8px',padding:'26px 34px',fontSize:40,fontWeight:600,color:'#263238',boxShadow:'0 14px 34px rgba(0,0,0,0.12)',opacity:fade(f,at,6),transform:`translateY(${(1-Math.min(s,1.05))*50}px) scale(${0.9+0.1*Math.min(s,1.05)})`}}>{m[0]}</div>;})}
 <div style={{alignSelf:'flex-end',background:c.color,color:'#fff',borderRadius:'30px 30px 8px 30px',padding:'24px 34px',fontSize:38,fontWeight:700,opacity:fade(f,dur*0.34,8)}}>One tracker. Watch ↓</div></div>
 {f>cardAt-4&&<div style={{position:'absolute',left:56,right:56,top:interpolate(t,[0.4,0.62],[1080,430],clamp),background:'#fff',borderRadius:36,padding:40,boxShadow:'0 34px 80px rgba(0,0,0,0.25)',transform:`scale(${0.9+0.1*Math.min(cs,1)})`,opacity:fade(f,cardAt,8)}}>
 <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}><div style={{fontWeight:900,fontSize:34,color:c.color,letterSpacing:2}}>AIRBNB TRACKER</div>
 <div style={{fontWeight:900,fontSize:54,color:'#14231A'}}>{c.hero}</div></div>
 <div style={{fontSize:30,color:'#667085',fontWeight:600,marginBottom:26}}>{c.heroLabel}</div><Rows c={c} start={0.48}/></div>}
 <Grain/><Caption c={c}/><EndCard c={c}/></AbsoluteFill>;};

/* F3 Receipt */
const F3=({c}:{c:Cfg})=>{const {f,t,dur}=useT();const print=interpolate(t,[0.05,0.62],[18,100],clamp);
 const lines:[string,string][]=[['CHIPS & SALSA','$4,492'],['AGUA FRESCA','$4,417'],['BAJA FISH TACO','$4,612.50'],['FOOD COST','28.5%'],['GROSS SALES','$33,993']];
 return <AbsoluteFill style={{background:`radial-gradient(900px 700px at 50% 30%, #7A2E08, ${c.color} 55%, #2A1206)`,fontFamily:'JetBrains Mono'}}><Brand light endAt={c.endAt}/>
 <div style={{position:'absolute',top:170,left:150,right:150,bottom:210,background:'#FDFBF6',borderRadius:6,boxShadow:'0 44px 100px rgba(0,0,0,0.5)',padding:'54px 52px',clipPath:`inset(0 0 ${100-print}% 0)`,transform:`translateY(${interpolate(t,[0,0.62],[60,0],clamp)}px)`}}>
 <div style={{textAlign:'center',fontWeight:700,fontSize:34,letterSpacing:3}}>FOOD TRUCK</div>
 <div style={{textAlign:'center',fontSize:27,color:'#667085',marginTop:8}}>JAN–JUN · FINANCE TRACKER</div>
 <div style={{borderTop:'3px dashed #98A2B3',margin:'34px 0'}}/>
 <div style={{fontWeight:700,fontSize:40,lineHeight:1.25,textAlign:'center'}}>{c.hook}</div>
 <div style={{borderTop:'3px dashed #98A2B3',margin:'34px 0'}}/>
 {lines.map((l,i)=>{const at=dur*(0.3+i*0.06);return <div key={i} style={{display:'flex',justifyContent:'space-between',fontSize:34,padding:'15px 0',opacity:fade(f,at,5),color:i===3?'#B42318':'#1D2939'}}><span>{l[0]}</span><b>{l[1]}</b></div>;})}
 <div style={{borderTop:'3px dashed #98A2B3',margin:'30px 0'}}/>
 <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><span style={{fontSize:36,fontWeight:700}}>NET PROFIT</span>
 <span style={{fontSize:64,fontWeight:700,color:'#2E7D4F',opacity:fade(f,dur*0.56,8)}}>{c.hero}</span></div>
 <div style={{marginTop:44,textAlign:'center',fontSize:30,letterSpacing:6}}>|||| ||| |||| | |||||</div>
 <div style={{position:'absolute',right:44,bottom:210,border:'6px solid #2E7D4F',color:'#2E7D4F',fontWeight:700,fontSize:46,padding:'8px 30px',borderRadius:14,transform:`rotate(-10deg) scale(${Math.min(pop(f,dur*0.66,10),1.1)})`,opacity:fade(f,dur*0.66,4)}}>PROFIT ✓</div></div>
 <Grain dark/><Caption c={c} light/><EndCard c={c} font='JetBrains Mono'/></AbsoluteFill>;};

/* F4 Dashboard Zoom-Tour */
const F4=({c}:{c:Cfg})=>{const {f,t,dur}=useT();
 const zoom=interpolate(t,[0,0.3,0.55,0.78],[1.12,1.0,1.14,1.03],clamp);
 const cx=interpolate(t,[0,0.55,0.78],[30,-24,0],clamp);const cy=interpolate(t,[0,0.55,0.78],[30,-50,0],clamp);
 const count=1350;
 return <AbsoluteFill style={{background:'linear-gradient(170deg,#F4F8F2,#E2EFE4)',fontFamily:M,overflow:'hidden'}}><Brand endAt={c.endAt}/>
 <div style={{position:'absolute',top:170,left:64,right:64,zIndex:5}}><Hook c={c} size={66}/></div>
 <div style={{position:'absolute',left:56,right:56,top:560,transform:`scale(${zoom}) translate(${cx}px,${cy}px)`,background:'#fff',borderRadius:38,padding:42,boxShadow:'0 40px 90px rgba(23,61,40,0.22)'}}>
 <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}>
 <div><div style={{fontWeight:900,letterSpacing:3,color:c.color,fontSize:28}}>RENT DASHBOARD</div>
 <div style={{fontSize:30,color:'#667085',fontWeight:600}}>Jan–Jun · 91.7% occupancy</div></div>
 <div style={{textAlign:'right'}}><div style={{fontWeight:900,fontSize:76,color:'#D92D20'}}>${count.toLocaleString()}</div>
 <div style={{fontWeight:800,letterSpacing:2,color:'#D92D20',fontSize:26}}>OVERDUE</div></div></div>
 <div style={{height:22,background:'#EAECF0',borderRadius:999,margin:'34px 0',overflow:'hidden'}}>
 <div style={{height:'100%',width:`${interpolate(t,[0.3,0.62],[8,94],clamp)}%`,background:`linear-gradient(90deg,${c.color},#57B06B)`,borderRadius:999}}/></div>
 <Rows c={c} start={0.42}/></div>
 <div style={{position:'absolute',left:interpolate(t,[0.45,0.62],[760,300],clamp),top:interpolate(t,[0.45,0.62],[1250,980],clamp),zIndex:20,transform:`scale(${t>0.62&&t<0.66?0.82:1})`}}>
 <svg width="64" height="64" viewBox="0 0 24 24"><path d="M4 2 L20 12 L12 14 L9 22 Z" fill="#14231A" stroke="#fff" strokeWidth="1.6"/></svg></div>
 {t>0.62&&<div style={{position:'absolute',left:270,top:950,width:90,height:90,borderRadius:'50%',border:`6px solid ${c.color}`,opacity:interpolate(t,[0.62,0.72],[0.9,0],clamp),transform:`scale(${interpolate(t,[0.62,0.72],[0.4,1.8],clamp)})`}}/>}
 <Grain/><Caption c={c}/><EndCard c={c}/></AbsoluteFill>;};

/* F5 Handwritten */
const F5=({c}:{c:Cfg})=>{const {f,t,dur}=useT();const draw=(at:number,len=26)=>interpolate(f,[at,at+len],[100,0],clamp);
 return <AbsoluteFill style={{background:'#FBF3DF',fontFamily:M,overflow:'hidden'}}>
 <AbsoluteFill style={{backgroundImage:'repeating-linear-gradient(180deg, transparent 0 74px, rgba(109,40,217,0.16) 74px 76px)'}}/>
 <div style={{position:'absolute',left:96,top:0,bottom:0,width:4,background:'rgba(217,45,32,0.4)'}}/><Brand endAt={c.endAt}/>
 <div style={{position:'absolute',top:190,left:140,right:80,transform:'rotate(-1.2deg)'}}>
 <div style={{fontFamily:'Caveat',fontWeight:700,fontSize:96,lineHeight:1.05,color:'#26306B'}}>10 kids, 10 payment days??</div>
 <svg width="820" height="40"><path d="M6 26 C 220 8, 560 34, 810 16" fill="none" stroke="#D92D20" strokeWidth="9" strokeLinecap="round" strokeDasharray="100" pathLength={100} strokeDashoffset={draw(14,30)}/></svg>
 <div style={{fontFamily:'Caveat',fontSize:56,color:'#5A5340',marginTop:6}}>who paid… who didn't?</div></div>
 <div style={{position:'absolute',left:130,right:70,top:640,background:'rgba(255,255,255,0.82)',borderRadius:18,padding:38,boxShadow:'0 24px 60px rgba(90,70,20,0.18)',transform:'rotate(0.6deg)'}}>
 <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><div style={{fontWeight:900,letterSpacing:2,color:c.color,fontSize:30}}>DAYCARE TRACKER</div>
 <div style={{position:'relative',fontWeight:900,fontSize:58,color:'#14231A'}}><span style={{background:`linear-gradient(transparent 55%, rgba(255,220,60,${fade(f,dur*0.55,10)*0.85}) 55%)`,padding:'0 10px'}}>{c.hero}</span></div></div>
 <div style={{fontSize:29,color:'#667085',fontWeight:600,marginBottom:24}}>{c.heroLabel} · 8 children · 965 child-days</div>
 <Rows c={c} start={0.3}/></div>
 <svg style={{position:'absolute',left:120,top:1180}} width="860" height="300">
 <ellipse cx="430" cy="150" rx="400" ry="120" fill="none" stroke="#D92D20" strokeWidth="10" strokeDasharray="100" pathLength={100} strokeDashoffset={draw(dur*0.6,36)} transform="rotate(-3 430 150)"/></svg>
 <div style={{position:'absolute',right:90,top:1500,background:'#FFF3A6',padding:'22px 34px',transform:'rotate(3deg)',boxShadow:'0 18px 40px rgba(0,0,0,0.18)',fontFamily:'Caveat',fontWeight:700,fontSize:58,color:'#5A4A00',opacity:fade(f,dur*0.66,8)}}>every family ✓</div>
 <Grain/><Caption c={c}/><EndCard c={c} font='Caveat'/></AbsoluteFill>;};

/* F6 Bold Poster */
const F6=({c}:{c:Cfg})=>{const {f,t,dur}=useT();
 const states=[['3','no-shows.'],['Who','owes you?'],['Stop','guessing.'],['Every session.','Every balance.']];
 const idx=t<0.2?0:t<0.38?1:t<0.55?2:3;const at=[0,0.2,0.38,0.55][idx]*dur;const s=pop(f,at,12);
 const bgs=[c.color,'#14231A',c.color,'#1E3A1E'];
 return <AbsoluteFill style={{background:bgs[idx],fontFamily:'Anton',overflow:'hidden'}}><Brand light endAt={c.endAt}/>
 <Img src={staticFile(`${c.slug}.png`)} style={{position:'absolute',left:90,right:90,bottom:330,width:900,borderRadius:28,opacity:0.32,transform:'rotate(-3deg)',boxShadow:'0 40px 90px rgba(0,0,0,0.4)'}}/>
 <div style={{position:'absolute',top:330,left:60,right:60,textAlign:'center',transform:`scale(${0.82+0.18*Math.min(s,1.05)}) rotate(${idx%2?-1.4:1.2}deg)`}}>
 <div style={{fontSize:idx===3?150:300,lineHeight:0.95,color:'#FDFBF6',letterSpacing:1}}>{states[idx][0]}</div>
 <div style={{fontSize:idx===3?130:210,lineHeight:0.98,color:'#D9F99D'}}>{states[idx][1]}</div></div>
 <div style={{position:'absolute',left:0,right:0,bottom:250,display:'flex',justifyContent:'center',gap:18}}>
 {c.rows.map((r,i)=>{const a=dur*(0.56+i*0.05);return <div key={i} style={{background:'#FDFBF6',borderRadius:18,padding:'18px 24px',textAlign:'center',opacity:fade(f,a,6),transform:`translateY(${(1-Math.min(pop(f,a),1))*40}px) rotate(${[-2,1.5,-1,2][i]}deg)`}}>
 <div style={{fontFamily:M,fontWeight:800,fontSize:24,color:'#667085'}}>{r[0].toUpperCase()}</div>
 <div style={{fontWeight:400,fontSize:52,color:r[2]==='LOSS'?'#D92D20':c.color}}>{r[1]}</div></div>;})}</div>
 <Grain dark/><Caption c={c} light/><EndCard c={c} font='Anton'/></AbsoluteFill>;};

/* F7 Swiss Grid */
const F7=({c}:{c:Cfg})=>{const {f,t,dur}=useT();const count=Math.round(interpolate(t,[0.01,0.3],[0,438300],{...clamp,easing:(x:number)=>1-Math.pow(1-x,3)}));
 const rule=(at:number)=>interpolate(f,[at,at+24],[0,100],clamp);
 return <AbsoluteFill style={{background:'#FDFBF6',fontFamily:M,color:'#101828'}}><Brand endAt={c.endAt}/>
 <div style={{position:'absolute',top:180,left:72,right:72,display:'flex',justifyContent:'space-between',fontSize:27,fontWeight:700,letterSpacing:6,color:'#667085'}}>
 <span>DIVORCE FINANCE</span><span>ESTATE LEDGER</span></div>
 <div style={{position:'absolute',top:240,left:72,height:3,background:c.color,width:`${rule(8)}%`,maxWidth:936}}/>
 <div style={{position:'absolute',top:330,left:72,right:72}}>
 <div style={{fontSize:34,fontWeight:700,letterSpacing:5,color:c.color}}>NET MARITAL ESTATE</div>
 <div style={{fontSize:158,fontWeight:900,letterSpacing:-4,lineHeight:1.02}}>${count.toLocaleString()}</div>
 <div style={{fontSize:52,fontWeight:600,lineHeight:1.2,marginTop:26,maxWidth:860}}>Splitting everything — what do you <span style={{fontFamily:'Georgia',fontStyle:'italic',color:c.color}}>actually keep?</span></div></div>
 <div style={{position:'absolute',left:72,right:72,top:1030}}>
 {c.rows.map((r,i)=>{const at=dur*(0.42+i*0.07);return <div key={i} style={{opacity:fade(f,at,12),transform:`translateY(${(1-fade(f,at,16))*18}px)`}}>
 <div style={{height:2,background:'#D0D5DD',width:`${rule(at)}%`}}/>
 <div style={{display:'flex',justifyContent:'space-between',padding:'26px 0',fontSize:40}}><span style={{fontWeight:600,color:'#344054'}}>{r[0]}</span><b style={{color:i===0?c.color:'#101828'}}>{r[1]}</b></div></div>;})}
 <div style={{height:2,background:'#D0D5DD'}}/></div>
 <Grain/><Caption c={c}/><EndCard c={c}/></AbsoluteFill>;};

/* F8 Dark Terminal */
const F8=({c}:{c:Cfg})=>{const {f,t,dur}=useT();
 const logs:[string,string,string][]=[['02:14','FUEL','−$16,972.40'],['02:14','FIXED COSTS','−$28,650'],['02:15','MAINTENANCE','−$4,785'],['02:15','MILES','28,935'],['02:16','LOADS','90']];
 const total=Math.round(interpolate(t,[0.55,0.75],[0,65130],clamp));
 return <AbsoluteFill style={{background:'#0E1116',fontFamily:'JetBrains Mono',color:'#D6E4EC',overflow:'hidden'}}>
 <AbsoluteFill style={{backgroundImage:'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px),linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',backgroundSize:'72px 72px'}}/><Brand light endAt={c.endAt}/>
 <div style={{position:'absolute',top:190,left:72,right:72}}>
 <div style={{fontSize:28,letterSpacing:5,color:'#5EEAD4'}}>{'>'} NIGHT LEDGER · OWNER-OPERATOR</div>
 <div style={{fontFamily:M,fontWeight:900,fontSize:64,lineHeight:1.12,color:'#F2F7FA',marginTop:30}}>{c.hook}</div></div>
 <div style={{position:'absolute',left:72,right:72,top:640,display:'flex',flexDirection:'column',gap:8}}>
 {logs.map((l,i)=>{const at=dur*(0.16+i*0.09);const chars=Math.floor(interpolate(f,[at,at+16],[0,40],clamp));
 const line=`${l[0]}  ${l[1].padEnd(14,' ')} ${l[2]}`;
 return <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'rgba(255,255,255,0.04)',borderLeft:`6px solid ${c.color}`,padding:'24px 28px',fontSize:37,opacity:fade(f,at,4)}}>
 <span>{line.slice(0,chars)}</span>
 <span style={{fontFamily:M,fontWeight:900,fontSize:23,letterSpacing:2,color:'#0E1116',background:'#4ADE80',padding:'7px 18px',borderRadius:999,opacity:fade(f,at+16,6)}}>LOGGED</span></div>;})}
 <div style={{marginTop:36,display:'flex',justifyContent:'space-between',alignItems:'baseline',borderTop:'2px dashed rgba(255,255,255,0.25)',paddingTop:34}}>
 <span style={{fontSize:34,letterSpacing:3}}>REVENUE</span>
 <span style={{fontSize:88,fontWeight:700,color:'#4ADE80',textShadow:'0 0 34px rgba(74,222,128,0.55)'}}>{t<0.55?'???':`$${total.toLocaleString()}`}<span style={{opacity:Math.floor(f/14)%2?1:0}}>_</span></span></div></div>
 <Grain dark/><Caption c={c} light/><EndCard c={c} font='JetBrains Mono'/></AbsoluteFill>;};

export const Proto=({cfg}:{cfg:Cfg})=>{
 switch(cfg.family){case 'F1':return <F1 c={cfg}/>;case 'F2':return <F2 c={cfg}/>;case 'F3':return <F3 c={cfg}/>;case 'F4':return <F4 c={cfg}/>;case 'F5':return <F5 c={cfg}/>;case 'F6':return <F6 c={cfg}/>;case 'F7':return <F7 c={cfg}/>;default:return <F8 c={cfg}/>;}
};
