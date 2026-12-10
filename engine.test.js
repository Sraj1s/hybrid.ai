const {test}=require('node:test');const assert=require('node:assert/strict');const {buildPlan}=require('./engine');
test('restrictions block draft',()=>assert.equal(buildPlan({restriction:'Yes'}).status,'review'));
test('additional goals are optional for the hybrid plan',()=>assert.equal(buildPlan({restriction:'No',days:3,goals:[]}).status,'draft'));
test('matches available days',()=>assert.equal(buildPlan({restriction:'No',days:4,goals:['Muscle','Strength','Mobility'],minutes:45}).days.length,4));
test('requires a supported training frequency',()=>assert.equal(buildPlan({restriction:'No',days:1}).status,'incomplete'));
test('home draft excludes cable row',()=>assert.ok(buildPlan({restriction:'No',days:3,goals:['Muscle','Strength','Mobility'],equipment:'Home',minutes:90}).days.every(d=>!d.movements.includes('Light cable row'))));

const sample={restriction:'No',days:2,goals:['Muscle','Power','Endurance'],equipment:'None',experience:'Beginner',minutes:30};
test('beginner plans exclude advanced movements and respect duration',()=>{for(const d of buildPlan(sample).days){assert.ok(d.estimatedMinutes<=30);assert.ok(d.details.length>0);assert.ok(d.details.every(e=>e.level==='beginner'&&e.equipment.includes('None')));}});
test('two day plan includes two resistance sessions',()=>assert.ok(buildPlan(sample).days.every(d=>d.focus.includes('resistance'))));

test('athletic sessions pair explosive work with strength, muscle-building reps and holds', () => {
  const plan = buildPlan({ ...sample, experience: 'Intermediate', equipment: 'Gym', jumpExperience: 'regular' });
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

test('short full-body sessions cover all four foundational patterns regardless of secondary goals', () => {
  for (const equipment of ['Gym', 'Home', 'None']) {
    for (const experience of ['Beginner', 'Intermediate', 'Advanced']) {
      const profile = { ...sample, equipment, experience, goals: ['Speed', 'Mobility'] };
      for (const day of buildPlan(profile).days) {
        const lifts = day.details.filter(exercise => ['Strength', 'Hypertrophy'].includes(exercise.block));
        assert.deepEqual(lifts.map(lift => lift.pattern).sort(), ['hinge', 'pull', 'push', 'squat']);
        assert.ok(lifts.every(lift => lift.plannedSets === 1));
        assert.equal(day.details[3].block, 'Landing prep');
        assert.ok(day.estimatedMinutes <= 30);
      }
    }
  }
});

test('confirmed jump practice and longer sessions change dosage without changing the hybrid foundation', () => {
  const profile = { ...sample, experience: 'Intermediate', equipment: 'Gym', jumpExperience: 'regular' };
  const short = buildPlan(profile).days[0];
  const longer = buildPlan({ ...profile, minutes: 45 }).days[0];
  assert.equal(short.details[3].block, 'Plyometrics');
  assert.ok(longer.details.filter(exercise => exercise.plannedSets === 3).length >= 4);
  assert.ok(longer.estimatedMinutes <= 45);
});

test('the library filters by athlete setup but can search the full catalog', () => {
  const { searchExercises } = require('./workoutLibrary');
  assert.deepEqual(searchExercises(sample, 'cable row', true), []);
  assert.ok(searchExercises(sample, 'cable row', false).some(exercise => exercise.name === 'Light cable row'));
  assert.ok(searchExercises(sample, '', true).every(exercise =>
    exercise.level === 'beginner' && exercise.equipment.includes('None') && !exercise.requiresCoach));
});
