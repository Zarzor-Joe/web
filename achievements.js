const ACHIEVEMENTS = [
  { id: "first_step",      name: "First Step",         desc: "Cleared your first day.",              type: "cleared", threshold: 1 },
  { id: "one_week",        name: "One Week Strong",    desc: "Cleared 7 days.",                       type: "cleared", threshold: 7 },
  { id: "quarter_century", name: "Quarter Century",    desc: "Cleared 25 days.",                      type: "cleared", threshold: 25 },
  { id: "quarter_mark",    name: "Quarter Mark",       desc: "Cleared 50 of 200 days.",                type: "cleared", threshold: 50 },
  { id: "halfway_hero",    name: "Halfway Hero",       desc: "Cleared 100 of 200 days.",               type: "cleared", threshold: 100 },
  { id: "home_stretch",    name: "Home Stretch",       desc: "Cleared 150 of 200 days.",               type: "cleared", threshold: 150 },
  { id: "expedition_done", name: "Expedition Complete",desc: "Cleared all 200 days. Incredible.",       type: "cleared", threshold: 200 },
  { id: "streak_3",        name: "Getting Consistent", desc: "Logged in 3 days in a row.",             type: "streak",  threshold: 3 },
  { id: "streak_7",        name: "Habit Forming",      desc: "Logged in 7 days in a row.",             type: "streak",  threshold: 7 },
  { id: "streak_30",       name: "Iron Will",          desc: "Logged in 30 days in a row.",            type: "streak",  threshold: 30 },
  { id: "first_todo",      name: "Getting Organized",  desc: "Completed your first to-do.",            type: "todos",   threshold: 1 },
  { id: "ten_todos",       name: "Task Master",        desc: "Completed 10 to-dos.",                   type: "todos",   threshold: 10 },
  { id: "first_pomo_set",  name: "Focused",            desc: "Customized your Pomodoro timer.",        type: "pomo_customized", threshold: 1 }
];

function clearedCount(marks) {
  return Object.values(marks || {}).filter(v => v === 2).length;
}
function doneTodosCount(todos) {
  return (todos || []).filter(t => t.done).length;
}

/**
 * Recomputes which achievements should be unlocked given the current state.
 * Returns the full array of unlocked achievement IDs (merged with any already unlocked).
 */
function computeUnlocked(state, loginStreak) {
  const unlocked = new Set(state.achievements || []);
  const cleared = clearedCount(state.marks);
  const todosDone = doneTodosCount(state.todos);
  const pomoCustomized = (state.pomoWork !== 25 || state.pomoBreak !== 5) ? 1 : 0;

  ACHIEVEMENTS.forEach(a => {
    let value = 0;
    if (a.type === 'cleared') value = cleared;
    else if (a.type === 'streak') value = loginStreak || 0;
    else if (a.type === 'todos') value = todosDone;
    else if (a.type === 'pomo_customized') value = pomoCustomized;

    if (value >= a.threshold) unlocked.add(a.id);
  });

  return Array.from(unlocked);
}

module.exports = { ACHIEVEMENTS, computeUnlocked, clearedCount, doneTodosCount };
