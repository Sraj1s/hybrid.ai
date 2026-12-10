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
    assert.deepEqual(day.details.slice(0, 3).map(exercise => exercise.block), ['Warm-up', 'Warm-up', 'Warm-up']);
    assert.equal(day.details[3].block, 'Plyometrics');
    assert.ok(day.details.some(exercise => exercise.block === 'Strength'));
    assert.ok(day.details.some(exercise => exercise.block === 'Hypertrophy'));
    assert.ok(day.details.some(exercise => exercise.block === 'Isometrics'));
    assert.ok(day.estimatedMinutes <= 30);
  }
});

test('beginner athletic sessions practice landings without prescribing jumps', () => {
  for (const day of buildPlan(sample).days) {
    assert.equal(day.details[3].block, 'Landing prep');
    assert.ok(day.details.every(exercise => exercise.block !== 'Plyometrics'));
    assert.ok(day.movements.includes('Side plank from knees'));
  }
});

test('warm-up and workout blocks fit supported schedules and durations', () => {
  for (const days of [2, 3, 4, 5]) {
    for (const minutes of [30, 45, 60, 75, 90, 120]) {
      for (const day of buildPlan({ ...sample, days, minutes }).days) {
        assert.equal(day.details[0].block, 'Warm-up');
        assert.equal(day.estimatedMinutes, day.details.reduce((sum, exercise) => sum + exercise.estimatedMinutes, 0));
        assert.ok(day.estimatedMinutes <= minutes);
      }
    }
  }
});

test('the shortest plans reserve a cool-down after the training phases', () => {
  for (const experience of ['Beginner', 'Intermediate']) {
    for (const day of buildPlan({ ...sample, days: 3, experience, equipment: 'Gym' }).days) {
      const blocks = day.details.map(exercise => exercise.block);
      assert.equal(blocks[0], 'Warm-up');
      assert.equal(blocks.at(-1), 'Cool-down mobility');
      assert.equal(day.details.at(-1).estimatedMinutes, 3);
      const power = blocks.findIndex(block => block === 'Landing prep' || block === 'Plyometrics');
      if (power >= 0) {
        assert.ok(blocks.indexOf('Hypertrophy') > power);
        assert.ok(blocks.indexOf('Isometrics') > blocks.indexOf('Hypertrophy'));
      } else {
        assert.ok(blocks.includes('Conditioning'));
      }
    }
  }
});

test('the same athlete gets different priorities when ranking muscle before strength', () => {
  const profile = { ...sample, equipment: 'Gym', experience: 'Intermediate' };
  const muscle = buildPlan({ ...profile, goals: ['Muscle', 'Strength', 'Power'] });
  const strength = buildPlan({ ...profile, goals: ['Strength', 'Muscle', 'Power'] });
  const lift = program => program.days[0].details.find(exercise => ['Strength','Hypertrophy'].includes(exercise.block));
  assert.equal(lift(muscle).block, 'Hypertrophy');
  assert.equal(lift(strength).block, 'Strength');
});

test('the library filters by athlete setup but can search the full catalog', () => {
  const { searchExercises } = require('./workoutLibrary');
  assert.deepEqual(searchExercises(sample, 'cable row', true), []);
  assert.ok(searchExercises(sample, 'cable row', false).some(exercise => exercise.name === 'Light cable row'));
  assert.ok(searchExercises(sample, '', true).every(exercise =>
    exercise.level === 'beginner' && exercise.equipment.includes('None') && !exercise.requiresCoach));
});
