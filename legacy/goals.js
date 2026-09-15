/* Flamona — one definition of what a learner's goal means.
   Three pages ask about it and all three used to describe it in their own words:
   auth.html collected it, profile.html let you change it, dashboard.html measured
   progress against it. Keeping the labels, the follow-up question and the
   milestones in one file means a goal can be renamed or re-tuned once.

   Shape of a goal:
     icon / label       what the learner sees
     cta / ctaLabel     where the dashboard card sends them next
     marks              three [metric, target, label] rows the progress bar averages;
                        metric is one of words | speak | listen | read | streak
     detail             the follow-up question, asked right after the goal is picked
                        ({ q, opts:[{v,label,note}] }) — the answer is stored as
                        user_onboarding.goal_detail and validated by onboarding_save */
(function () {
  var VW = (window.VW = window.VW || {});

  VW.GOALS = {
    ielts: {
      icon: '🎯', label: 'A band score',
      cta: 'speaking.html', ctaLabel: 'Practise speaking',
      marks: [['speak', 6, 'speaking mocks'], ['listen', 10, 'videos listened'], ['words', 600, 'words learned']],
      detail: {
        q: 'Which band are you going for?',
        opts: [
          { v: 'band_5_5', label: '5.5', note: 'A pass for many courses' },
          { v: 'band_6',   label: '6.0', note: 'Most undergraduate places' },
          { v: 'band_6_5', label: '6.5', note: 'Most master’s places' },
          { v: 'band_7',   label: '7.0', note: 'Competitive universities' },
          { v: 'band_7_5', label: '7.5', note: 'Scholarships, visas' },
          { v: 'band_8',   label: '8.0+', note: 'Near-native precision' }
        ]
      }
    },
    study_abroad: {
      icon: '🎓', label: 'Study abroad',
      cta: 'destination.html', ctaLabel: 'Continue Destination',
      marks: [['words', 800, 'words learned'], ['read', 12, 'articles read'], ['listen', 8, 'videos listened']],
      detail: {
        q: 'What are you going for?',
        opts: [
          { v: 'bachelor',        label: 'Bachelor’s',  note: 'First degree' },
          { v: 'master',          label: 'Master’s',    note: 'Postgraduate' },
          { v: 'phd',             label: 'PhD',              note: 'Research' },
          { v: 'scholarship',     label: 'A scholarship',    note: 'Funded place' },
          { v: 'language_school', label: 'Language school',  note: 'A term abroad' },
          { v: 'undecided',       label: 'Not decided yet',  note: 'Still looking' }
        ]
      }
    },
    career: {
      icon: '💼', label: 'Work and career',
      cta: 'destination.html', ctaLabel: 'Keep building',
      marks: [['words', 600, 'words learned'], ['read', 10, 'articles read'], ['speak', 4, 'speaking mocks']],
      detail: {
        q: 'What would change for you?',
        opts: [
          { v: 'better_job',  label: 'A better job',     note: 'Somewhere new' },
          { v: 'work_abroad', label: 'Working abroad',   note: 'Or remotely' },
          { v: 'interviews',  label: 'Interviews',       note: 'Getting through them' },
          { v: 'daily_work',  label: 'Everyday work',    note: 'Calls, email, meetings' },
          { v: 'promotion',   label: 'A promotion',      note: 'Where you already are' }
        ]
      }
    },
    school: {
      icon: '📚', label: 'School and lessons',
      cta: 'study.html', ctaLabel: 'Jump back in',
      marks: [['words', 500, 'words learned'], ['read', 8, 'articles read'], ['listen', 6, 'videos listened']],
      detail: {
        q: 'Which one is it?',
        opts: [
          { v: 'school_lessons', label: 'School lessons', note: 'Keeping up in class' },
          { v: 'school_exam',    label: 'An exam',        note: 'Coming up this year' },
          { v: 'university',     label: 'University',     note: 'Studying in English' },
          { v: 'olympiad',       label: 'An olympiad',    note: 'Competing' }
        ]
      }
    },
    travel: {
      icon: '✈️', label: 'Travel and people',
      cta: 'speaking.html', ctaLabel: 'Practise speaking',
      marks: [['speak', 8, 'speaking mocks'], ['listen', 8, 'videos listened'], ['words', 400, 'words learned']],
      detail: {
        q: 'What is waiting for you?',
        opts: [
          { v: 'trip_soon',      label: 'A trip soon',      note: 'A date in the calendar' },
          { v: 'living_abroad',  label: 'Living abroad',    note: 'Moving, not visiting' },
          { v: 'talking_freely', label: 'Talking freely',   note: 'To anyone, anywhere' },
          { v: 'friends_online', label: 'Friends online',   note: 'People you already know' }
        ]
      }
    },
    self_growth: {
      icon: '🔥', label: 'To become someone else',
      cta: 'planning.html', ctaLabel: 'See your plan',
      marks: [['streak', 30, 'day streak'], ['words', 700, 'words learned'], ['read', 10, 'articles read']],
      detail: {
        q: 'What are you building?',
        opts: [
          { v: 'discipline', label: 'Discipline',  note: 'Showing up daily' },
          { v: 'knowledge',  label: 'Knowledge',   note: 'Reading what you could not' },
          { v: 'confidence', label: 'Confidence',  note: 'Speaking without freezing' },
          { v: 'everything', label: 'All of it',   note: 'The whole thing' }
        ]
      }
    },
    other: {
      icon: '✨', label: 'Something of my own',
      cta: 'planning.html', ctaLabel: 'See your plan',
      marks: [['words', 500, 'words learned'], ['read', 10, 'articles read'], ['speak', 4, 'speaking mocks']]
      // no follow-up chips: they already wrote the answer in their own words
    }
  };

  /** The goal object, always something usable. */
  VW.goalMeta = function (goal) { return VW.GOALS[goal] || VW.GOALS.other; };

  /* Every metric the target bar can measure, in the order Profile lists them and
     in the words the app uses elsewhere. `sug` is the number offered when somebody
     switches a metric on that their goal does not ship with. */
  VW.METRICS = ['words', 'speak', 'listen', 'read', 'streak', 'quiz', 'review'];
  VW.MARK_LABELS = {
    words:  'words learned',
    speak:  'speaking mocks',
    listen: 'videos listened',
    read:   'articles read',
    streak: 'day streak',
    quiz:   'quizzes taken',
    review: 'words in review'
  };
  VW.MARK_SUGGEST = { words: 500, speak: 5, listen: 10, read: 10, streak: 30, quiz: 10, review: 200 };

  /* The milestones the bar averages, with the learner's own choices applied.
     A goal ships with three, but that is a starting point, not a rule: Profile
     offers all seven and stores the answer in `overrides`.

       key absent          -> the goal's own default, if it has one for this metric
       key present, >= 1   -> that number, whatever the goal shipped with
       key present, 0      -> switched off, not counted at all
       key present, junk   -> treated as absent

     Everything switched off would leave a bar with nothing to measure, so that
     falls back to the goal's own three rather than drawing an empty card. */
  VW.goalMarks = function (goal, overrides) {
    var defs = {};
    VW.goalMeta(goal).marks.forEach(function (m) { defs[m[0]] = m[1]; });
    var o = (overrides && typeof overrides === 'object') ? overrides : {};
    var out = [];
    VW.METRICS.forEach(function (k) {
      var target = null;
      if (Object.prototype.hasOwnProperty.call(o, k)) {
        var n = Number(o[k]);
        if (isFinite(n) && n >= 0 && n <= 100000) {
          if (n < 1) return;                       // explicitly switched off
          target = Math.floor(n);
        }
      }
      if (target === null) target = defs[k] || null;
      if (target) out.push([k, target, VW.MARK_LABELS[k]]);
    });
    if (!out.length) {
      out = VW.goalMeta(goal).marks.map(function (m) { return [m[0], m[1], m[2]]; });
    }
    return out;
  };

  /** The default target for one metric of a goal, or 0 when the goal does not use it. */
  VW.goalMarkDefault = function (goal, metric) {
    var marks = VW.goalMeta(goal).marks;
    for (var i = 0; i < marks.length; i++) if (marks[i][0] === metric) return marks[i][1];
    return 0;
  };

  /** Is this metric counted right now — either by the goal's default or by choice? */
  VW.goalMarkOn = function (goal, metric, overrides) {
    var o = (overrides && typeof overrides === 'object') ? overrides : {};
    if (Object.prototype.hasOwnProperty.call(o, metric)) {
      var n = Number(o[metric]);
      if (isFinite(n) && n >= 0 && n <= 100000) return n >= 1;
    }
    return !!VW.goalMarkDefault(goal, metric);
  };

  /** The label of a stored goal_detail, or '' when it does not belong to this goal. */
  VW.goalDetailLabel = function (goal, detail) {
    var g = VW.GOALS[goal];
    if (!g || !g.detail || !detail) return '';
    for (var i = 0; i < g.detail.opts.length; i++) {
      if (g.detail.opts[i].v === detail) return g.detail.opts[i].label;
    }
    return '';
  };

  /** How the target reads in one line: "A band score" -> "Band 7.0". */
  VW.goalHeadline = function (o) {
    o = o || {};
    if (o.goal === 'other') return o.goal_other || VW.GOALS.other.label;
    var g = VW.GOALS[o.goal];
    if (!g) return '';
    var d = VW.goalDetailLabel(o.goal, o.goal_detail);
    if (!d) return g.label;
    if (o.goal === 'ielts') return 'Band ' + d;
    return g.label + ' · ' + d;
  };
})();
