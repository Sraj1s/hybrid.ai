function readSet(reps, kg) {
  const repCount = Number(reps);
  const load = Number(String(kg ?? '').replace(',', '.'));
  if (!/^\d+$/.test(String(reps).trim()) || !Number.isSafeInteger(repCount) ||
      repCount < 1 || !Number.isFinite(load) || load < 0) {
    return null;
  }
  return { reps: repCount, kg: load };
}

function readHold(value) {
  const seconds = Number(value);
  return /^\d+$/.test(String(value).trim()) && Number.isSafeInteger(seconds) && seconds > 0
    ? { seconds }
    : null;
}

function workoutEntries(entries) {
  return Object.fromEntries(Object.entries(entries).flatMap(([name, entry]) => {
    const sets = entry.setDetails || [];
    if (sets.length && sets.every(set => Object.hasOwn(set, 'seconds'))) {
      return [[name, { setDetails: sets, sets: String(sets.length) }]];
    }
    if (sets.length) {
      return [[name, {
        setDetails: sets,
        sets: String(sets.length),
        reps: String(Math.min(...sets.map(set => set.reps))),
        kg: String(Math.max(...sets.map(set => set.kg))),
      }]];
    }
    const minutes = Number(String(entry.minutes ?? '').replace(',', '.'));
    return Number.isFinite(minutes) && minutes > 0 ? [[name, { minutes: String(minutes) }]] : [];
  }));
}

function hasLoggedExercise(exercise, entries) {
  return Object.hasOwn(entries, exercise.name) ||
    Boolean(exercise.alternative && Object.hasOwn(entries, exercise.alternative.name));
}

module.exports = { readSet, readHold, workoutEntries, hasLoggedExercise };
