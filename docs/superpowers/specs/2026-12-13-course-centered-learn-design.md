# Course-centred Learn tab — design

## Intent
The Learn tab is hard to understand: four shortcut buttons (courses, question bank, assessments,
schedule) each open a list that mixes every course. Students think in subjects. Make the course the
one place a subject lives, and keep a single small cross-course "today" view so nobody has to open
every course to know what to study today.

## Goals
- Learn tab = a "today" card + "my courses". No shortcut buttons.
- Course page = tabs: الدروس · الواجبات · بنك الأسئلة · الجدول. Everything for that subject is inside.
- Assessments, question-bank papers and schedule sessions shown in a course belong to that course.

## Non-goals
- No change to the Flutter app here (the mock is the design source; the app ports it later).
- No change to the detail screens: taking an assessment, its result, a bank paper, the document
  viewer, a plan preview.

## Anti-goals
- Bringing the mixed cross-course lists back under another name.
- Hiding locked content: locked bank papers stay visible in their course (that is what sells access).

## Approaches considered
1. **Today card + course tabs (picked).** Simple mental model; the one cross-course need ("what's
   today?") survives as one card.
2. Everything inside courses, no today card. Simplest, but a student with three courses has to open
   each to see their day.
3. Keep the hub shortcuts and also add course tabs. Two ways to reach everything; keeps the confusion.

## Design
**Learn tab**
- Header «تعلّم».
- Signed in: «اليوم» card — today's planned sessions from every course (time, title, course), plus
  assessments still to hand in (status «مطلوب»), each labelled with its course. A session opens its
  course's الجدول tab; an assessment opens its take screen. Quiet line when nothing is due.
- «كورساتي»: one card per accessible course — cover, title, teacher, progress bar, and small hints
  («2 واجب مطلوب», «جلسة اليوم 5:00م»). Opens the course.
- «تصفّح الكورسات» link and the «اشتراكاتي» row.
- No access yet: the existing scan / redeem / browse card. Guest: sign-in prompt + browse.
- The continue-learning rail goes: the course cards carry progress now.

**Course page**
- Hero, badges, title, facts and the locked callout stay above the tabs.
- Sticky tab bar, selected tab kept in `?tab=lessons|assessments|bank|schedule`.
- الدروس: teacher, progress, about, modules (as today). The start/unlock footer shows on this tab only.
- الواجبات: this course's assessments (live store), counts «N مطلوبة · N مُصححة»; guest → sign-in;
  empty state.
- بنك الأسئلة: papers whose linked courses include this one; locked ones visible with a lock; empty state.
- الجدول: guest → sign-in. Following a plan of this course: that plan card (leave plan) and this
  course's sessions for the next 7 days grouped by day, with complete / edit / cancel. Not following:
  this course's plans to adopt; empty state if it has none.

**Retired**
- `/assessments`, `/bank`, `/schedule`, `/plans`, `/plans/catalog` redirect to `/learn`. Every link to
  them (notifications, plan preview, adopt, scan, subject page…) points at the course tab instead.
- Plans not tied to any course become unreachable — accepted.

## Left to the builder
Exact spacing/visuals follow the existing kit; tab bar style follows the existing chip/tab patterns.
