const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readSet, workoutEntries } = require('./workoutSets');
const { advise } = require('./progression');

test('keeps individual sets and summarizes the heaviest load and lowest rep count', () => {
  const setDetails = [readSet('12', '20'), readSet('10', '22,5')];
  assert.deepEqual(workoutEntries({ Squat: { setDetails, reps: '99', kg: '90' }, Walk: { minutes: '15' } }), {
    Squat: { setDetails: [{ reps: 12, kg: 20 }, { reps: 10, kg: 22.5 }], sets: '2', reps: '10', kg: '22.5' },
    Walk: { minutes: '15' },
  });
});

test('skips unlogged drafts and invalid sets', () => {
  for (const reps of ['0', '-1', '1.5', 'Infinity', '', '1e2']) assert.equal(readSet(reps, '10'), null);
  assert.equal(readSet('10', '-1'), null);
  assert.deepEqual(readSet('10', ''), { reps: 10, kg: 0 });
  assert.deepEqual(workoutEntries({ Squat: { reps: '10', kg: '20', setDetails: [] }, Walk: { minutes: '0' } }), {});
});

test('mixed loads do not qualify for progression and uniform legacy sets still do', () => {
  const completion = { pain: 'No', completed: 'Yes', effort: 'Comfortable' };
  const legacy = { sets: '2', reps: '12', kg: '20' };
  const mixed = workoutEntries({ Squat: { setDetails: [readSet(12, 10), readSet(12, 20)] } }).Squat;
  const today = '2026-12-05';
  const recovery = { kind: 'recovery', day: today, payload: { energy: 4, sleep: 8, soreness: 1 } };
  const workout = (day, entry) => ({ kind: 'workout', day, payload: { ...completion, entries: { Squat: entry } } });
  const advice = (entry, repTarget) => advise({ name: 'Squat', pattern: 'squat', repTarget }, [recovery, workout(today, entry), workout('2026-12-03', legacy)], { restriction: 'No' }, today);
  assert.match(advice(mixed), /Maintain current workload/);
  assert.match(advice(legacy), /smallest available load increase/);
  assert.match(advice({ ...legacy, reps: '8' }, 8), /smallest available load increase/);
  assert.match(advice(legacy, 15), /Maintain current workload/);
});

test('keeps each isometric hold measured in seconds', () => {
  const { readHold } = require('./workoutSets');
  assert.equal(readHold('0'), null);
  assert.equal(readHold('12.5'), null);
  const setDetails = [readHold('15'), readHold('20')];
  assert.deepEqual(workoutEntries({ Plank: { setDetails } }), {
    Plank: { sets: '2', setDetails: [{ seconds: 15 }, { seconds: 20 }] },
  });
});

test('a no-jump set completes its planned power slot and keeps its own exercise name', () => {
  const { hasLoggedExercise } = require('./workoutSets');
  const exercise = { name: 'Small squat jump and stick', alternative: { name: 'Snap-down to landing stance' } };
  const entries = workoutEntries({ [exercise.alternative.name]: { setDetails: [readSet('3', '0')] } });
  assert.equal(hasLoggedExercise(exercise, entries), true);
  assert.equal(hasLoggedExercise(exercise, {}), false);
  assert.deepEqual(Object.keys(entries), [exercise.alternative.name]);
});
