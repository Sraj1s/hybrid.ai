const exercises=require('./exercises');
const strength=['Muscle','Strength'], conditioning=['Speed','Power','Endurance','Agility'];
const instructions={'Sit-to-stand':'Use a stable chair; stand smoothly and lower with control.','Wall push-up':'Hands on wall, body straight; bend elbows then press away.','Supported calf raise':'Hold stable support, rise onto toes slowly and lower.','Walking':'Walk at a comfortable pace where conversation is possible.','Controlled marching':'March slowly with upright posture and controlled foot placement.','Ankle mobility drill':'With support, gently move knee forward over toes while heel stays down.','Thoracic rotation':'Rotate upper back gently without forcing range.','Light cable row':'Sit upright, pull handles toward ribs and return slowly.'};
function buildPlan(p){
 if(!p||p.restriction!=='No')return {status:'review',days:[]};
 const n=Number(p.days);if(![2,3,4,5].includes(n)||!Array.isArray(p.goals)||p.goals.length<3||p.goals.length>5)return {status:'incomplete',days:[]};
 const available=exercises.filter(e=>e.equipment.includes(p.equipment||'None'));
 const days=Array.from({length:n},(_,i)=>{
 const focus=i%2===0?'Resistance foundations':'Conditioning and mobility';
 const tags=i%2===0?[...strength,'Mobility']:[...conditioning,'Flexibility','Mobility'];
 const pool=available.filter(e=>e.tags.some(t=>tags.includes(t)));
 const selected=pool.sort((a,b)=>Number(b.tags.some(t=>p.goals.includes(t)))-Number(a.tags.some(t=>p.goals.includes(t)))).slice(0,4);
 return {day:i+1,focus,duration:Number(p.minutes)||45,movements:selected.map(e=>e.name),details:selected.map(e=>({name:e.name,instruction:instructions[e.name],suggestion:e.name==='Walking'?'5–10 minutes easy':e.tags.some(t=>strength.includes(t))?'1–2 sets of 8 comfortable reps; rest 60–90 seconds':'1–2 rounds of gentle controlled movement'}))};
 });return {status:'draft',days};
}
module.exports={buildPlan};