const exercises = require('./exercises');

const levels = { beginner: 0, intermediate: 1, advanced: 2 };
const supportedEquipment = ['Gym', 'Home', 'None'];

function exercisesForProfile(profile) {
  const equipment = supportedEquipment.includes(profile.equipment) ? profile.equipment : 'None';
  const level = levels[profile.experience?.toLowerCase()] ?? levels.beginner;
  const goals = Array.isArray(profile.goals) ? profile.goals : [];

  function score(exercise) {
    return goals.reduce((total, goal, index) =>
      total + (exercise.tags.includes(goal) ? goals.length - index : 0), 0);
  }

  return exercises.filter(exercise =>
    !exercise.requiresCoach && exercise.equipment.includes(equipment) && levels[exercise.level] <= level)
    .map(exercise => ({ exercise, priorityScore: score(exercise) }))
    .sort((left, right) => right.priorityScore - left.priorityScore);
}

function searchExercises(profile, query, matchProfile) {
  const pool = matchProfile ? exercisesForProfile(profile).map(item => item.exercise) : exercises;
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return pool.filter(exercise => {
    const keywords = [exercise.name, exercise.pattern, ...exercise.muscles, ...exercise.tags].join(' ').toLowerCase();
    return terms.every(term => keywords.includes(term));
  });
}

module.exports = { exercisesForProfile, searchExercises };
