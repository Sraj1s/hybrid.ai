// Prototype scheduling only. No validated exercise prescription.
function buildPlan(profile) {
 if (!profile || profile.restriction !== 'No') return {status:'review',days:[]};
 const count=Number(profile.days);
 if (![2,3,4,5].includes(count) || !Array.isArray(profile.goals) || !profile.goals.length) return {status:'incomplete',days:[]};
 const strength=profile.goals.includes('Muscle')||profile.goals.includes('Strength');
 const conditioning=profile.goals.some(x=>['Speed','Power','Endurance','Agility'].includes(x));
 const days=Array.from({length:count},(_,i)=>({day:i+1,focus: i%2===0 && strength?'Resistance technique':conditioning?'Conditioning foundations':'Movement foundations',duration:profile.minutes,notes:'Prototype session category; exercise dosage requires validation.'}));
 return {status:'draft',days};
}
module.exports={buildPlan};