const exercises = require('./exercises');
const { exercisesForProfile } = require('./workoutLibrary');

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
  block: 'Landing prep',
  suggestion: '2 sets of 3 controlled landings without jumping. Reset between reps.',
  restSeconds: 60,
  instruction: 'Rise tall, then quickly settle into a shallow athletic stance without leaving the floor. Pause and reset.',
};

const coolDown = {
  name: 'Easy cool-down',
  pattern: 'mobility',
  instruction: 'Ease down with a slow walk or march, then use gentle stretches through a comfortable range.',
  equipment: ['Gym', 'Home', 'None'],
  level: 'beginner',
};

const warmUp = [
  {
    name: 'Easy walk or march',
    instruction: 'Gradually pick up the pace while keeping conversation easy.',
    estimatedMinutes: 3,
  },
  {
    name: 'Dynamic mobility',
    instruction: 'Alternate ankle rocks, hip hinges, shallow squats and arm circles. Move smoothly through a comfortable range.',
    estimatedMinutes: 3,
  },
  {
    name: 'Rehearse today’s movements',
    instruction: 'Practice easy unloaded reps of the first lower- and upper-body movements. Rehearse the landing stance before jumping.',
    estimatedMinutes: 2,
  },
].map(drill => ({
  ...drill,
  pattern: 'mobility',
  block: 'Warm-up',
  equipment: ['Gym', 'Home', 'None'],
  level: 'beginner',
  suggestion: drill.estimatedMinutes + ' minutes at an easy pace',
}));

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
  const pool = exercisesForProfile(profile);

  const days = Array.from({ length: sessions }, (_, index) => {
    const training = index % 2 === 0 || sessions === 2;
    const cycle = sessions === 2 ? index : Math.floor(index / 2);
    const details = training ? [...warmUp] : [];
    let used = training ? warmUp.reduce((total, drill) => total + drill.estimatedMinutes, 0) : 0;

    function add(exercise, block, budget, suggestion, restSeconds, repTarget) {
      if (!exercise || budget < 3 || used + budget > duration) return;
      details.push({ ...exercise, block: block[0].toUpperCase() + block.slice(1), suggestion, restSeconds, repTarget, estimatedMinutes: budget });
      used += budget;
    }
    function pick(pattern) {
      const candidates = pool.filter(({ exercise }) => exercise.pattern === pattern);
      const topScore = candidates[0]?.priorityScore;
      const bestMatches = candidates.filter(item => item.priorityScore === topScore);
      return bestMatches[cycle % bestMatches.length]?.exercise;
    }

    if (training) {
      if (beginner) {
        add(landingPractice, landingPractice.block, 3, landingPractice.suggestion, landingPractice.restSeconds);
      } else {
        const landing = {
          ...library['Bodyweight squat'],
          name: 'Small squat jump and stick',
          pattern: 'power',
          level: 'intermediate',
          alternative: landingPractice,
          instruction: 'Use a small jump on a clear surface. Land quietly on both feet, pause in a shallow squat and reset. Switch to the no-jump landing drill if you are new to jumps or cannot land quietly and steadily. Stop if you feel pain.',
        };
        add(landing, 'Plyometrics', 4, '2 sets of 3 small jumps with a full reset. Rest 90–120 seconds.', 90);
      }
      const hold = beginner || cycle % 2 === 0 ? library['Side plank from knees'] : library['Forearm plank'];
      const strengthFirst = goals.indexOf('Strength');
      const muscleFirst = goals.indexOf('Muscle');
      const prioritizeMuscle = muscleFirst >= 0 && (strengthFirst < 0 || muscleFirst < strengthFirst);
      const order = prioritizeMuscle || cycle % 2 !== 0
        ? [resistance[1], resistance[3], resistance[2], resistance[0], ...resistance.slice(4)]
        : resistance;
      const available = order.map(([pattern, block]) => [pick(pattern), block]).filter(([exercise]) => exercise);
      const budget = beginner ? 4 : 5;
      const slots = Math.floor((duration - used - 6) / budget);
      for (const [exercise, block] of available.slice(0, slots)) {
        const suggestion = beginner
          ? '1–2 sets of 8–12 controlled reps. Leave about 3 reps in reserve.'
          : block === 'strength'
            ? '2 sets of 5–8 controlled reps. Leave 2–3 reps in reserve. Rest 2 minutes.'
            : '2–3 sets of 8–15 controlled reps. Leave 2–3 reps in reserve.';
        const repTarget = beginner ? 12 : block === 'strength' ? 8 : 15;
        add(exercise, block, budget, suggestion, block === 'strength' ? 120 : 90, repTarget);
      }
      add(hold, 'Isometrics', 3, '2 sets of 15–25 seconds. Breathe throughout. For side plank, hold on each side.', 60);
    } else {
      add(warmUp[0], 'Warm-up', 3, warmUp[0].suggestion);
      add(warmUp[1], 'Warm-up', 3, warmUp[1].suggestion);
      const aerobic = Math.min(30, duration - used - 6);
      add(pick('aerobic'), 'Conditioning', aerobic, aerobic + ' minutes at conversational effort');
      add(pick('balance'), 'Balance', 3, '1–2 rounds of 20–30 seconds per side');
    }
    add(coolDown, 'Cool-down mobility', 3, '3 minutes at an easy pace.');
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
