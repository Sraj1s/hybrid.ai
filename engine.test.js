const {test}=require('node:test');const assert=require('node:assert/strict');const {buildPlan}=require('./engine');
test('restrictions block draft',()=>assert.equal(buildPlan({restriction:'Yes'}).status,'review'));
test('missing goals block draft',()=>assert.equal(buildPlan({restriction:'No',days:3,goals:[]}).status,'incomplete'));
test('matches available days',()=>assert.equal(buildPlan({restriction:'No',days:4,goals:['Muscle','Strength','Mobility'],minutes:45}).days.length,4));
test('rejects two goals',()=>assert.equal(buildPlan({restriction:'No',days:3,goals:['Muscle','Speed']}).status,'incomplete'));
test('home draft excludes cable row',()=>assert.ok(buildPlan({restriction:'No',days:3,goals:['Muscle','Strength','Mobility'],equipment:'Home',minutes:90}).days.every(d=>!d.movements.includes('Light cable row'))));

const sample={restriction:'No',days:2,goals:['Muscle','Power','Endurance'],equipment:'None',experience:'Beginner',minutes:30};
test('beginner plans exclude advanced movements and respect duration',()=>{for(const d of buildPlan(sample).days){assert.ok(d.estimatedMinutes<=30);assert.ok(d.details.length>0);assert.ok(d.details.every(e=>e.level==='beginner'&&e.equipment.includes('None')));}});
test('two day plan includes two resistance sessions',()=>assert.ok(buildPlan(sample).days.every(d=>d.focus.includes('resistance'))));

test('athletic sessions pair explosive work with strength, muscle-building reps and holds', () => {
  const plan = buildPlan({ ...sample, experience: 'Intermediate', equipment: 'Gym' });
  for (const day of plan.days) {
    assert.equal(day.details[0].block, 'Plyometrics');
    assert.ok(day.details.some(exercise => exercise.block === 'Strength'));
    assert.ok(day.details.some(exercise => exercise.block === 'Hypertrophy'));
    assert.ok(day.details.some(exercise => exercise.block === 'Isometrics'));
    assert.ok(day.estimatedMinutes <= 30);
  }
});

test('beginner athletic sessions practice landings without prescribing jumps', () => {
  for (const day of buildPlan(sample).days) {
    assert.equal(day.details[0].block, 'Landing prep');
    assert.ok(day.details.every(exercise => exercise.block !== 'Plyometrics'));
    assert.ok(day.movements.includes('Side plank from knees'));
  }
});
