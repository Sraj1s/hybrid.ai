const exercises=require('./exercises');
function buildPlan(p){
 if(!p||p.restriction!=='No')return {status:'review',days:[]};
 const n=Number(p.days);if(![2,3,4,5].includes(n)||!Array.isArray(p.goals)||p.goals.length<3||p.goals.length>5)return {status:'incomplete',days:[]};
 const duration=[30,45,60,75,90,120].includes(Number(p.minutes))?Number(p.minutes):45;
 const beginner=!['Intermediate','Advanced'].includes(p.experience);
 const pool=exercises.filter(e=>e.equipment.includes(p.equipment||'None')&&!e.requiresCoach&&(e.level==='beginner'||!beginner));
 const schedule=n===2?['strength','strength']:n===3?['strength','aerobic','strength']:n===4?['strength','aerobic','strength','aerobic']:['strength','aerobic','strength','aerobic','strength'];
 const days=schedule.map((type,i)=>{
 const details=[];let used=8;
 function add(pattern,budget){
 const candidates=pool.filter(e=>e.pattern===pattern).sort((a,b)=>Number(b.tags.some(t=>p.goals.includes(t)))-Number(a.tags.some(t=>p.goals.includes(t))));
 if(!candidates.length||budget<3||used+budget>duration)return;
 const e=candidates[Math.floor(i/2)%candidates.length];
 const sets=beginner?1:2;
 const suggestion=pattern==='aerobic'?budget+' minutes at conversational effort':pattern==='power'?'2 sets of 3 controlled fast reps; rest 2 minutes':pattern==='mobility'||pattern==='balance'||pattern==='coordination'?'1–2 gentle rounds, 20–30 seconds each':sets+' sets of 8–12 controlled reps; rest 60–120 seconds; leave 2–4 reps in reserve';
 details.push({...e,suggestion,estimatedMinutes:budget});used+=budget;
 }
 if(type==='strength'){
 if(!beginner&&p.goals.includes('Power')&&duration>=45)add('power',5);
 for(const pattern of ['squat','hinge','push','pull','core','ankle','single-leg'])add(pattern,beginner?4:5);
 if(n===2)add('aerobic',Math.min(10,duration-used));
 }else{add('aerobic',Math.min(30,duration-12));if(p.goals.some(g=>['Speed','Agility'].includes(g)))add('coordination',4);add('balance',3);}
 add('mobility',3);
 return {day:i+1,focus:type==='strength'?'Full-body resistance foundations':'Aerobic and movement foundations',duration,estimatedMinutes:used,movements:details.map(e=>e.name),details};
 });return {status:'draft',days};
}
module.exports={buildPlan};
