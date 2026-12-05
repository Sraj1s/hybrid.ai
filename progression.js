// Conservative advisory progression; never automatically increase load.
function advise(exercise,logs,profile,today){
 if(profile?.restriction!=='No')return 'Training paused pending safety review.';
 const workouts=logs.filter(l=>l.kind==='workout');
 const latest=workouts[0]?.payload;
 if(latest?.pain==='Yes')return 'Do not progress. Stop painful movements and seek appropriate professional guidance if pain persists or is concerning.';
 const recovery=logs.find(l=>l.kind==='recovery'&&l.day===today)?.payload;
 if(!recovery)return 'Log today’s recovery before considering progression.';
 if(recovery.energy<=2||recovery.soreness>=4||recovery.sleep<6)return 'Consider rest or a lighter session today; do not increase training demands.';
 if(exercise.block==='Isometrics'||!['squat','hinge','push','pull','core','ankle','single-leg'].includes(exercise.pattern))return 'Maintain comfortable technique and effort; no automatic progression.';
 const history=workouts.filter(l=>l.payload.entries?.[exercise.name]).slice(0,2);
 if(history.length<2||history[0].day===history[1].day)return 'Keep the current comfortable workload while building a consistent history.';
 const a=history[0].payload.entries[exercise.name],b=history[1].payload.entries[exercise.name];
 const good=history.every(l=>l.payload.pain==='No'&&l.payload.completed==='Yes'&&l.payload.effort==='Comfortable');
 const repTarget=exercise.repTarget ?? 12;
 const uniformLoad = [a,b].every(entry => !entry.setDetails?.length || entry.setDetails.every(set => set.kg === Number(entry.kg)));
 if(!good||!uniformLoad||![a,b].every(v=>Number(v.sets)>0&&Number(v.reps)>=repTarget&&v.kg!==undefined&&String(v.kg).trim()!==''&&Number.isFinite(Number(v.kg))&&Number(v.kg)>=0)||Number(a.kg)!==Number(b.kg)||Number(a.sets)!==Number(b.sets))return 'Maintain current workload; prioritize technique and consistent completion.';
 return Number(a.kg)>0?'Two comfortable sessions at the same load: consider the smallest available load increase next time, returning to the lower rep range.':'Two comfortable sessions: consider a small increase in difficulty only if technique remains controlled.';
}
module.exports={advise};
