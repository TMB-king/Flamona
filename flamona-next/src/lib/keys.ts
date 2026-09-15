/* Every localStorage key the app uses, in one place.
   Typing a key as a literal in two files is how data quietly goes missing
   when one of them is renamed — so import from here instead. */
export const K = {
  /* the Lifelong Learning road */
  stop: "fl_road_progress",
  stopA2: "fl_stop_a2",
  roadTotal: "fl_road_total",
  roadNext: "fl_road_next",
  learn: "fl_learn",
  introDone: "fl_intro_done",
  introLang: "fl_intro_lang",
  tourDone: "fl_tour_done",
  /* time */
  pomo: "fl_pomo",
  online: "fl_online",
  target: "fl_target",
  birth: "fl_birth",
  /* the rest */
  sfx: "fl_sfx",
  notify: "fl_notify",
  level: "fl_level",
  levelAsked: "fl_level_asked",
  owner: "fl_owner",
  theme: "vw_theme",
  font: "vw_font",
  book: "vw_book",
  active: "vw_active",
  exWidth: "fl_ex_width",
  /* The Lamp — the daily magazine */
  lampLevel: "fl_lamp_level",
  lampSeen: "fl_lamp_seen",
  /* the older study/quiz/speaking records — all per learner */
  mistakes: "vw_mistakes",
  stats: "vw_stats",
  testDone: "vw_testdone",
  writeDone: "vw_writedone",
  qBest: "vw_qbest",
  writeReps: "vw_write_reps",
  activity: "vw_activity",
  dailyGoal: "vw_daily_goal",
  goalDate: "vw_goal_date",
  goalCount: "vw_goal_count",
  lastUnit: "vw_last_unit",
  speakHist: "vw_speak_conv_hist",
  onb: "vw_onb",
} as const;

export type KeyName = keyof typeof K;
