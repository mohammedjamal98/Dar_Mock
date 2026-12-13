"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { BadgeCheck, BookOpen, Clock, KeyRound, LibraryBig, PlayCircle, Users } from "lucide-react";
import { courses, getTeacher, subjects, type Course, type Subject } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import { ProgressBar, Rating } from "@/components/ui";
import { CmsConfig, headingFrom, layoutFrom, subjectGradient } from "./config";
import { CmsHeadingBlock, CmsTap } from "./shared";

// ── Subjects (`learning/subject_widget.dart`) ────────────────────────────────

function SubjectTile({ subject, cfg }: { subject: Subject; cfg: CmsConfig }) {
  const fill = cfg.str(["fillStyle"]) ?? "solid";
  const shape = cfg.str(["itemShape"]) ?? "rounded";
  const labelPos = cfg.str(["labelPosition"]) ?? "below";
  const inside = labelPos === "inside";
  const radius = shape === "circle" ? "rounded-full" : shape === "square" ? "" : "rounded-[20px]";
  // Mock subjects carry no `colorHex`, so the accent resolves to the brand red.
  const accent = cfg.str(["accentSource"]) === "neutral" ? "#6A6C6E" : undefined;
  const soft = fill === "soft";

  return (
    <Link href={`/subject/${subject.id}`} className="tap flex flex-col items-center">
      <div
        className={`relative aspect-square w-full overflow-hidden ${radius}`}
        style={soft ? { background: "rgb(var(--brand-500) / 0.12)" } : { background: subjectGradient(accent) }}
      >
        {subject.image ? (
          <img src={subject.image} alt={subject.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <BookOpen className={`h-1/3 w-1/3 ${soft ? "text-brand" : "text-white"}`} />
          </div>
        )}
        {inside && (
          <>
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
            <p className="absolute inset-x-1 bottom-1.5 truncate text-center text-[12px] font-semibold leading-[1.15] text-white">{subject.name}</p>
          </>
        )}
      </div>
      {labelPos === "below" && <p className="mt-2 w-full truncate text-center text-[12px] font-semibold leading-[1.2] text-ink">{subject.name}</p>}
    </Link>
  );
}

export function CmsSubjects({ config, isCarousel }: { config: CmsConfig; isCarousel: boolean }) {
  const ids = config.strList(["subjectIds"]);
  const cap = config.intOr(["maxSubjects", "maxItems"], 12);
  const list = (ids.length ? ids.map((id) => subjects.find((s) => s.id === id)).filter((s): s is Subject => !!s) : subjects).slice(0, cap);
  if (!list.length) return null;

  const heading = headingFrom(config);
  const columns = Math.min(6, Math.max(2, config.intOr(["mobileColumns"], 4)));
  const spacing = config.dbl(["spaceBetween"]) ?? 12;

  return (
    <div>
      <CmsHeadingBlock heading={heading} onViewAllHref={heading.showViewAll ? "/subjects" : undefined} />
      {isCarousel ? (
        <div className="flex overflow-x-auto px-4 no-scrollbar" style={{ gap: spacing }}>
          {list.map((s) => (
            <div key={s.id} className="shrink-0" style={{ width: Math.max(48, 358 / (columns + 0.5)) }}>
              <SubjectTile subject={s} cfg={config} />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid px-4 py-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, columnGap: spacing, rowGap: 14 }}>
          {list.map((s) => (
            <SubjectTile key={s.id} subject={s} cfg={config} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Courses (`learning/course_widget.dart` + catalog `CourseCard`) ───────────

const lessonCount = (c: Course) => c.modules.reduce((s, m) => s + m.lessons.length, 0);
const durationLabel = (c: Course) => {
  const min = c.modules.flatMap((m) => m.lessons).reduce((s, l) => s + l.durationMin, 0);
  const h = Math.floor(min / 60);
  return h ? `${h} س ${min % 60} د` : `${min} د`;
};

function CourseCover({ course, accessible, showAccessState }: { course: Course; accessible: boolean; showAccessState: boolean }) {
  return (
    <div className={`relative h-24 bg-gradient-to-br ${course.gradient}`}>
      <div className="flex h-full items-center justify-center">
        <BookOpen className="h-[30px] w-[30px] text-white/85" />
      </div>
      {showAccessState && (
        <span className="absolute end-2 top-2">
          {accessible ? (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success-fill">
              <BadgeCheck className="h-3.5 w-3.5 text-white" />
            </span>
          ) : course.access === "free" ? (
            <span className="rounded-full bg-surface px-1.5 py-0.5 text-[10px] font-extrabold text-success shadow-card">مجاني</span>
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/35">
              <KeyRound className="h-[13px] w-[13px] text-white" />
            </span>
          )}
        </span>
      )}
    </div>
  );
}

/** `CourseAccessLine` — never computed from price: unlocked · free · needs a code. */
function AccessLine({ course, accessible }: { course: Course; accessible: boolean }) {
  if (accessible)
    return (
      <span className="inline-flex items-center gap-1 text-[12.5px] font-extrabold leading-[1.2] text-success">
        <BadgeCheck className="h-[13px] w-[13px]" /> مُفعّل
      </span>
    );
  if (course.access === "free") return <span className="text-[12.5px] font-extrabold leading-[1.2] text-success">مجاني</span>;
  return (
    <span className="inline-flex items-center gap-1 text-[12px] font-extrabold leading-[1.2] text-gold">
      <KeyRound className="h-[13px] w-[13px]" /> بكود الوصول
    </span>
  );
}

function CmsCourseCard({ course, cfg }: { course: Course; cfg: CmsConfig }) {
  const { isEntitled } = useEntitlement();
  // A free course shows its "free" marker; the check is for one the learner unlocked.
  const accessible = course.access !== "free" && isEntitled(course);
  const showAccess = cfg.boolOr(["showAccessState"], true);
  const showTeacher = cfg.boolOr(["showTeacher"], true);
  const showLessons = cfg.boolOr(["showLessonCount"], false);
  const showDuration = cfg.boolOr(["showDuration"], false);
  const showRating = cfg.boolOr(["showRating"], false);
  const showStudents = cfg.boolOr(["showStudentCount"], false);
  const style = cfg.str(["itemStyle"]) ?? "card";
  const filled = style !== "bordered" && style !== "plain";
  const radius = { square: "rounded-lg", circle: "rounded-full" }[cfg.str(["itemShape"]) ?? ""] ?? "rounded-[20px]";

  return (
    <Link
      href={`/course/${course.id}`}
      className={`tap block h-full overflow-hidden ${radius} ${filled ? "bg-surface shadow-card" : ""} ${style === "bordered" ? "border border-line/5" : ""}`}
    >
      <CourseCover course={course} accessible={accessible} showAccessState={showAccess} />
      <div className="p-3">
        <p className="line-clamp-2 h-[38px] text-[13.5px] font-extrabold leading-[1.35] text-ink">{course.title}</p>
        {showTeacher && <p className="mt-1 truncate text-[11.5px] font-medium leading-[1.2] text-ink-soft">{getTeacher(course.teacherId)?.name}</p>}
        {(showRating || showStudents) ? (
          <div className="mt-2 flex items-center">
            {showRating && <Rating value={course.rating} />}
            <span className="flex-1" />
            {showStudents && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-faint">
                <Users className="h-[13px] w-[13px]" /> {course.students}
              </span>
            )}
          </div>
        ) : (showLessons || showDuration) ? (
          <div className="mt-2 flex items-center text-[11px] font-semibold text-ink-faint">
            {showLessons && (
              <span className="inline-flex items-center gap-1">
                <LibraryBig className="h-[13px] w-[13px]" /> {lessonCount(course)} درس
              </span>
            )}
            <span className="flex-1" />
            {showDuration && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-[13px] w-[13px]" /> {durationLabel(course)}
              </span>
            )}
          </div>
        ) : null}
        {showAccess && (
          <>
            <div className="my-2 h-px bg-line/5" />
            <AccessLine course={course} accessible={accessible} />
          </>
        )}
      </div>
    </Link>
  );
}

export function CmsCourses({ config, isCarousel, featured = false }: { config: CmsConfig; isCarousel: boolean; featured?: boolean }) {
  const cap = config.intOr(["maxCourses", "maxItems"], 8);
  const ids = config.strList(["courseIds"]);
  let list = ids.length ? courses.filter((c) => ids.includes(c.id)) : courses;
  const subjectId = config.str(["subjectId"]);
  if (subjectId) list = list.filter((c) => c.subjectId === subjectId);
  if (config.boolOr(["onlyFree", "freeOnly"], false)) list = list.filter((c) => c.access === "free");
  if (featured && !ids.length) list = list.filter((c) => c.featured);
  list = list.slice(0, cap);
  if (!list.length) return null;

  const authored = headingFrom(config);
  const heading =
    featured && !authored.title?.trim() ? { ...authored, title: "كورسات مميزة", showViewAll: true } : authored;
  const layout = layoutFrom(config, 2);
  // `viewportFraction` = 1 / (columns + 0.2) of a 390px screen.
  const cardWidth = Math.max(140, Math.min(358, 390 / (layout.columns + 0.2)));

  return (
    <div>
      <CmsHeadingBlock heading={heading} onViewAllHref={heading.showViewAll ? (subjectId ? `/courses?subject=${subjectId}` : "/courses") : undefined} />
      {isCarousel ? (
        <div className="flex overflow-x-auto px-4 no-scrollbar" style={{ gap: layout.spaceBetween }}>
          {list.map((c) => (
            <div key={c.id} className="shrink-0" style={{ width: cardWidth }}>
              <CmsCourseCard course={c} cfg={config} />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid px-4 py-1" style={{ gridTemplateColumns: `repeat(${layout.columns}, minmax(0, 1fr))`, gap: layout.spaceBetween }}>
          {list.map((c) => (
            <CmsCourseCard key={c.id} course={c} cfg={config} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── ContinueLearning (`learning/continue_learning_widget.dart`) ──────────────

export function CmsContinueLearning({ config }: { config: CmsConfig }) {
  const { isGuest, continueLesson, progressOf } = useSession();

  if (isGuest) {
    const behavior = config.str(["anonymousBehavior"]);
    const hide = behavior != null ? behavior === "hide" : config.boolOr(["hideWhenAnonymous"], false);
    if (hide) return null;
    return (
      <div className="px-4 py-1">
        <div className="flex items-center gap-3 rounded-2xl bg-surface-muted p-4">
          <p className="flex-1 text-[14px] text-ink-soft">{config.localized(["anonymousText", "signInPrompt"]) ?? "سجّل دخولك وابدأ التعلّم"}</p>
          <Link href="/login" className="tap rounded-xl bg-brand-500 px-3 py-1.5 text-[14px] font-medium text-white">
            {config.localized(["anonymousCtaText"]) ?? "تسجيل الدخول"}
          </Link>
        </div>
      </div>
    );
  }

  // A learner with no history has nothing to resume — the block is simply absent.
  if (!continueLesson) return null;
  const rows = [continueLesson].slice(0, config.intOr(["maxItems"], 3));
  const heading = headingFrom(config);
  const style = config.str(["itemStyle"]) ?? "card";
  const isCard = style !== "bordered" && style !== "plain";
  const showBar = config.boolOr(["showProgressBar", "showProgress"], true);
  const showPct = config.boolOr(["showPercentLabel"], true);
  const showCounts = config.boolOr(["showLessonCounts"], false);
  const showImage = config.boolOr(["showImage"], true);
  const showLast = config.boolOr(["showLastLesson"], true);

  return (
    <div>
      <CmsHeadingBlock heading={heading} onViewAllHref={heading.viewAllLink} />
      <div className="space-y-2 px-4">
        {rows.map(({ course, lesson }) => {
          const all = course.modules.flatMap((m) => m.lessons);
          const done = all.filter((l) => l.progressPct >= 100).length;
          const pct = lesson.progressPct || progressOf(course);
          return (
            <Link
              key={course.id}
              href={`/lesson/${lesson.id}`}
              className={`tap flex items-center gap-3 rounded-[20px] p-3 ${
                style === "plain" ? "" : isCard ? "bg-surface-raised shadow-card" : "bg-surface"
              } ${style === "bordered" ? "border border-line/5" : ""}`}
            >
              {showImage && (
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${isCard ? "bg-white/10" : "bg-brand-50"}`}>
                  <PlayCircle className={`h-[30px] w-[30px] ${isCard ? "text-white" : "text-brand"}`} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                {showCounts && (
                  <p className={`truncate text-[11px] font-semibold leading-[1.3] ${isCard ? "text-white/60" : "text-ink-soft"}`}>
                    {done} من {all.length} دروس مكتملة
                  </p>
                )}
                {showLast && (
                  <p className={`truncate text-[11px] font-semibold leading-[1.3] ${isCard ? "text-white/60" : "text-ink-soft"}`}>{course.title}</p>
                )}
                <p className={`truncate text-[14.5px] font-extrabold leading-[1.3] ${isCard ? "text-white" : "text-ink"}`}>
                  {showLast ? lesson.title : course.title}
                </p>
                {showBar && <ProgressBar value={pct} className="mt-1.5" />}
                {showPct && (
                  <p className={`mt-0.5 truncate text-[11px] font-medium leading-[1.3] ${isCard ? "text-white/60" : "text-ink-soft"}`}>
                    متابعة عند {pct}%
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
      <div className="h-2" />
    </div>
  );
}

// ── StreakBanner (`learning/streak_banner_widget.dart`) ──────────────────────

const fill = (t: string, days?: number, longest?: number) =>
  t
    .replaceAll("{days}", days == null ? "" : String(days))
    .replaceAll("{longest}", longest == null ? "" : String(longest))
    .replace(/\s{2,}/g, " ")
    .trim();

export function CmsStreakBanner({ config }: { config: CmsConfig }) {
  const { isGuest, streakDays } = useSession();
  const hideWhenNoStreak = config.boolOr(["hideWhenNoStreak"], true);
  if (isGuest && config.boolOr(["hideWhenAnonymous"], true)) return null;
  const hasData = !isGuest;
  if (hasData && streakDays === 0 && hideWhenNoStreak) return null;

  const days = hasData ? streakDays : undefined;
  const longest = hasData ? Math.max(streakDays, 11) : undefined;
  // The mock learner has not studied yet today — the urgent line shows.
  const todayDone = false;
  const title = fill(config.localized(["title"]) ?? "سلسلة مذاكرة {days} أيام 🔥", days, longest);
  const safe = config.localized(["subtitle", "body"]) ?? config.localized(["subtitleUrgent", "bodyUrgent"]) ?? "حافظت على سلسلتك اليوم، أحسنت!";
  const urgent = config.localized(["subtitleUrgent", "bodyUrgent"]) ?? config.localized(["subtitle", "body"]) ?? "حافظ على تقدمك، لا تكسر السلسلة اليوم!";
  const subtitle = fill(todayDone ? safe : urgent, days, longest);
  const showCount = config.boolOr(["showStreakCount"], true) && !!days;
  const showLongest = config.boolOr(["showLongestStreak"], false) && !!longest;
  const style = config.str(["style"]) ?? "solid";
  const solid = style !== "soft" && style !== "outlined";
  const icon = config.str(["icon"]) ?? "🔥";

  const box =
    style === "soft"
      ? "bg-brand-500/[0.12]"
      : style === "outlined"
        ? "bg-surface border-[1.5px] border-brand-500"
        : "bg-gradient-to-br from-brand-500 to-brand-700 shadow-card";

  return (
    <div className="px-4 py-1">
      <CmsTap href={config.str(["link"])} className={`flex items-center gap-3 rounded-[20px] p-4 ${box}`}>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[22px] ${solid ? "bg-white/20" : "bg-brand-500/15"}`}>
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          {title && <p className={`truncate text-[14px] font-bold leading-[1.3] ${solid ? "text-white" : "text-ink"}`}>{title}</p>}
          {subtitle && <p className={`mt-0.5 line-clamp-2 text-[12px] font-medium leading-[1.5] ${solid ? "text-white/90" : "text-ink-soft"}`}>{subtitle}</p>}
        </div>
        {showCount && (
          <div className="flex flex-col items-end">
            <span className={`text-[24px] font-extrabold leading-none tabular-nums ${solid ? "text-white" : "text-ink"}`}>{days}</span>
            {showLongest && <span className={`text-[10px] font-medium ${solid ? "text-white/75" : "text-ink-soft"}`}>أفضل سلسلة {longest} يومًا</span>}
          </div>
        )}
      </CmsTap>
    </div>
  );
}
