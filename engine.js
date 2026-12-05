const exercises = require('./exercises');

const resistance = [
  ['squat', 'strength'],
  ['hinge', 'hypertrophy'],
  ['push', 'hypertrophy'],
  ['pull', 'strength'],
  ['single-leg', 'hypertrophy'],
  ['ankle', 'hypertrophy'],
];
const library = Object.fromEntries(exercises.map(exercise => [exercise.name, exercise]));
const landingPractice = {
  ...library['Bodyweight squat'],
  name: 'Snap-down to landing stance',
  pattern: 'power',
  instruction: 'Rise tall, then quickly settle into a shallow athletic stance without leaving the floor. Pause and reset.',
};

function buildPlan(profile) {
  if (profile?.restriction !== 'No') return { status: 'review', days: [] };
  const sessions = Number(profile.days);
  const goals = profile.goals;
  if (![2, 3, 4, 5].includes(sessions) || !Array.isArray(goals) || goals.length < 3 || goals.length > 5) {
    return { status: 'incomplete', days: [] };
  }

  const minutes = Number(profile.minutes);
  const duration = [30, 45, 60, 75, 90, 120].includes(minutes) ? minutes : 45;
  const beginner = !['Intermediate', 'Advanced'].includes(profile.experience);
  const equipment = profile.equipment || 'None';
  const pool = exercises.filter(exercise => exercise.equipment.includes(equipment) &&
    !exercise.requiresCoach && (exercise.level === 'beginner' || !beginner));
  const matchesGoal = exercise => Number(exercise.tags.some(tag => goals.includes(tag)));

  const days = Array.from({ length: sessions }, (_, index) => {
    const training = index % 2 === 0 || sessions === 2;
    const cycle = sessions === 2 ? index : Math.floor(index / 2);
    const details = [];
    let used = 8;

    function add(exercise, block, budget, suggestion, restSeconds) {
      if (!exercise || budget < 3 || used + budget > duration) return;
      details.push({ ...exercise, block: block[0].toUpperCase() + block.slice(1), suggestion, restSeconds, estimatedMinutes: budget });
      used += budget;
    }
    function pick(pattern) {
      const candidates = pool.filter(exercise => exercise.pattern === pattern)
        .sort((a, b) => matchesGoal(b) - matchesGoal(a));
      return candidates[cycle % candidates.length];
    }

    if (training) {
      if (beginner) {
        add(landingPractice, 'Landing prep', 3, '2 sets of 3 controlled landings without jumping. Reset between reps.', 60);
      } else {
        const landing = {
          ...library['Bodyweight squat'],
          name: 'Small squat jump and stick',
          pattern: 'power',
          level: 'intermediate',
          instruction: 'Use a small jump on a clear surface. Land quietly on both feet, pause in a shallow squat and reset. Stop if the landings become unstable.',
        };
        add(landing, 'Plyometrics', 4, '2 sets of 3 small jumps with a full reset. Rest 90–120 seconds.', 90);
      }
      const hold = beginner || cycle % 2 === 0 ? library['Side plank from knees'] : library['Forearm plank'];
      const order = cycle % 2 === 0 ? resistance : [resistance[1], resistance[3], resistance[2], resistance[0], ...resistance.slice(4)];
      const available = order.map(([pattern, block]) => [pick(pattern), block]).filter(([exercise]) => exercise);
      const budget = beginner ? 4 : 5;
      const slots = Math.floor((duration - used - 3) / budget);
      for (const [exercise, block] of available.slice(0, slots)) {
        const suggestion = beginner
          ? '1–2 sets of 8–12 controlled reps. Leave about 3 reps in reserve.'
          : block === 'strength'
            ? '2 sets of 5–8 controlled reps. Leave 2–3 reps in reserve. Rest 2 minutes.'
            : '2–3 sets of 8–15 controlled reps. Leave 2–3 reps in reserve.';
        add(exercise, block, budget, suggestion, block === 'strength' ? 120 : 90);
      }
      add(hold, 'Isometrics', 3, '2 sets of 15–25 seconds. Breathe throughout. For side plank, hold on each side.', 60);
      if (sessions === 2) {
        const aerobic = Math.min(10, duration - used);
        add(pick('aerobic'), 'Conditioning', aerobic, aerobic + ' minutes at conversational effort');
      }
    } else {
      const aerobic = Math.min(30, duration - 12);
      add(pick('aerobic'), 'Conditioning', aerobic, aerobic + ' minutes at conversational effort');
      add(pick('balance'), 'Balance', 3, '1–2 rounds of 20–30 seconds per side');
    }
    add(pick('mobility'), 'Mobility', 3, '1–2 gentle rounds through a comfortable range');
    return {
      day: index + 1,
      focus: training ? 'Full-body resistance and athletic power' : 'Aerobic and movement foundations',
      duration,
      estimatedMinutes: used,
      movements: details.map(exercise => exercise.name),
      details,
    };
  });
  return { status: 'draft', days };
}

module.exports = { buildPlan };
