"use client";

import { useEffect, useRef, useState } from "react";
import { notFound, useRouter } from "next/navigation";
import {
  ChevronLeft,
  CircleCheck,
  CircleCheckBig,
  CirclePlay,
  Clock,
  LibraryBig,
  Lock,
  Pause,
  Play,
  RefreshCw,
  SkipForward,
  Trophy,
  VideoOff,
  type LucideIcon,
} from "lucide-react";
import { useEntitlement } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import {
  courseAssessmentRows,
  flatLessons,
  formatLessonDuration,
  lessonAssessments,
  lessonMeta,
  resolveLesson,
  type FlatLesson,
  type LessonAssessmentRow,
} from "@/lib/data/learning";
import Header from "@/components/Header";
import { Badge, Button, EmptyState, ProgressBar } from "@/components/ui";
import { AssessmentRowCard, FooterBar, LearningScreen, Sheet } from "@/components/learning/LearningKit";

/**
 * `lesson_player_screen.dart` — header + 16:9 player on top, then the lesson's
 * heading, the course rollup, the description, its homework, «تعليم الدرس كمكتمل»
 * and the previous/next rows. The footer moves to the next lesson, or back to
 * the course from the last one.
 */
export default function LessonPage({ params }: { params: { id: string } }) {
  const f = resolveLesson(params.id);
  if (!f) notFound();
  return <LessonPlayer key={f.key} f={f} />;
}

function LessonPlayer({ f }: { f: FlatLesson }) {
  const router = useRouter();
  const { signedIn } = useSession();
  const { isLessonAccessible, isLessonDone, markLessonDone } = useEntitlement();
  const [completing, setCompleting] = useState(false);
  const [sheet, setSheet] = useState<null | { courseFinished: boolean; rows: LessonAssessmentRow[] }>(null);
  const [retrying, setRetrying] = useState(false);

  const all = flatLessons(f.course);
  const prev = all[f.flatIndex - 1];
  const next = all[f.flatIndex + 1];
  const done = isLessonDone(f.key);
  const meta = lessonMeta(f);
  const homework = lessonAssessments(f);

  if (!isLessonAccessible(f))
    return (
      <LearningScreen title={f.course.title}>
        <EmptyState icon={<Lock className="h-7 w-7" />} title="تعذّر فتح الدرس" />
        <div className="px-8">
          <Button
            variant="ghost"
            full
            disabled={retrying}
            onClick={() => {
              setRetrying(true);
              setTimeout(() => setRetrying(false), 700);
            }}
          >
            <RefreshCw className={`h-[18px] w-[18px] ${retrying ? "animate-spin" : ""}`} /> إعادة المحاولة
          </Button>
        </div>
      </LearningScreen>
    );

  const completedCount = all.filter((x) => x.key === f.key || isLessonDone(x.key)).length;

  /** Marking done is the moment the lesson's work falls due (`LessonCompletedSheet`). */
  const complete = () => {
    if (done) return;
    markLessonDone(f.key);
    if (!signedIn) return;
    const courseFinished = completedCount >= all.length;
    const rows = courseFinished
      ? courseAssessmentRows(f.course).filter((r) => r.status !== "graded")
      : homework.filter((r) => r.status === null || r.status === "draft");
    if (rows.length) setSheet({ courseFinished, rows });
  };

  const rollupDone = all.filter((x) => isLessonDone(x.key)).length;
  const rollupPct = (rollupDone / all.length) * 100;

  return (
    <>
      <LearningScreen
        header={
          <div className="shrink-0">
            <Header title={f.course.title} />
            <FakeVideo
              hasVideo={meta.hasVideo}
              durationMin={f.lesson.durationMin}
              startPct={done ? 0 : f.lesson.progressPct}
              onEnded={complete}
            />
          </div>
        }
        footer={
          <FooterBar>
            {next ? (
              <Button full onClick={() => router.replace(`/lesson/${next.key}`)}>
                <CirclePlay className="h-[18px] w-[18px]" /> الدرس التالي
              </Button>
            ) : (
              <Button variant="dark" full href={`/course/${f.course.id}`}>
                <LibraryBig className="h-[18px] w-[18px]" /> العودة إلى الكورس
              </Button>
            )}
          </FooterBar>
        }
      >
        <div className="px-4 pb-6 pt-4">
          {/* Heading */}
          <p className="truncate text-[12px] font-semibold leading-[1.3] text-ink-faint">{f.course.title}</p>
          <h1 className="mt-0.5 text-[18px] font-extrabold leading-[1.4] text-ink">{f.lesson.title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone="gray">
              <Clock className="h-3 w-3" /> {formatLessonDuration(f.lesson.durationMin)}
            </Badge>
            {done ? (
              <Badge tone="green">
                <CircleCheck className="h-3 w-3" /> مكتمل
              </Badge>
            ) : (
              <Badge tone="amber">قيد المتابعة</Badge>
            )}
          </div>

          {signedIn && (
            <div className="mt-4 rounded-[20px] bg-surface p-3.5 shadow-card">
              <div className="flex items-center">
                <p className="flex-1 text-[13.5px] font-extrabold leading-[1.3] text-ink">تقدّمك في الكورس</p>
                <span className="text-[13.5px] font-extrabold leading-[1.3] text-brand">{Math.round(rollupPct)}%</span>
              </div>
              <ProgressBar value={rollupPct} className="mt-2" />
              <p className="mt-1.5 text-[11.5px] font-medium leading-[1.3] text-ink-soft">
                {rollupDone} من {all.length} دروس مكتملة
              </p>
            </div>
          )}

          {meta.description && (
            <div className="mt-4">
              <p className="text-[15px] font-extrabold text-ink">عن الدرس</p>
              <p className="mt-1.5 text-[13.5px] font-medium leading-[1.7] text-ink-soft">{meta.description}</p>
            </div>
          )}

          {signedIn && homework.length > 0 && (
            <div className="mt-4">
              <p className="text-[15px] font-extrabold text-ink">واجبات الدرس</p>
              <div className="mt-2.5">
                {homework.map((r) => (
                  <div key={r.id} className="mb-2.5">
                    <AssessmentRowCard row={r} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {!done && (
            <div className="mt-4">
              <Button
                variant="soft"
                full
                disabled={completing}
                onClick={() => {
                  setCompleting(true);
                  setTimeout(() => {
                    setCompleting(false);
                    complete();
                  }, 500);
                }}
              >
                {completing ? (
                  <span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
                ) : (
                  <CircleCheck className="h-[18px] w-[18px]" />
                )}
                تعليم الدرس كمكتمل
              </Button>
            </div>
          )}

          {/* Up next */}
          <p className="mt-4 text-[15px] font-extrabold text-ink">التالي في الكورس</p>
          <div className="mt-2 rounded-[20px] bg-surface px-1.5 py-1 shadow-card">
            {prev && (
              <Adjacent icon={SkipForward} label="الدرس السابق" title={prev.lesson.title} onClick={() => router.replace(`/lesson/${prev.key}`)} />
            )}
            {next ? (
              <Adjacent icon={CirclePlay} label="الدرس التالي" title={next.lesson.title} onClick={() => router.replace(`/lesson/${next.key}`)} />
            ) : (
              <p className="p-3 text-center text-[12.5px] font-medium leading-[1.4] text-ink-faint">هذا آخر درس في الكورس 🎉</p>
            )}
          </div>
        </div>
      </LearningScreen>

      {sheet && (
        <Sheet onClose={() => setSheet(null)}>
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success-50 text-success">
              {sheet.courseFinished ? <Trophy className="h-6 w-6" /> : <CircleCheckBig className="h-6 w-6" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-extrabold leading-[1.3] text-ink">
                {sheet.courseFinished ? "خلّصت الكورس 🎉" : "خلّصت الدرس ✅"}
              </p>
              <p className="mt-1 text-[12.5px] font-medium leading-[1.6] text-ink-soft">
                {sheet.courseFinished ? "بقى واجب الكورس بس — تگدر تسلّمه هسه." : "هذا الواجب المطلوب منك بعد هذا الدرس."}
              </p>
            </div>
          </div>
          <div className="mt-4">
            {sheet.rows.map((r) => (
              <div key={r.id} className="mb-2.5">
                <AssessmentRowCard row={r} />
              </div>
            ))}
          </div>
          <Button variant="soft" full onClick={() => setSheet(null)}>
            لاحقاً
          </Button>
        </Sheet>
      )}
    </>
  );
}

function Adjacent({ icon: IconCmp, label, title, onClick }: { icon: LucideIcon; label: string; title: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="tap flex w-full items-center gap-2.5 px-2 py-2.5 text-start">
      <IconCmp className="h-[18px] w-[18px] shrink-0 text-brand" />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold leading-[1.2] text-ink-faint">{label}</p>
        <p className="truncate text-[13px] font-bold leading-[1.3] text-ink">{title}</p>
      </div>
      <ChevronLeft className="h-4 w-4 shrink-0 text-ink-faint" />
    </button>
  );
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * Stand-in for `LessonVideoView`: a black 16:9 frame with native-style controls.
 * Playback runs at 60× so a lesson can be watched to its end in the demo; the
 * end fires `onEnded`, which completes the lesson like the real player does.
 */
function FakeVideo({
  hasVideo,
  durationMin,
  startPct,
  onEnded,
}: {
  hasVideo: boolean;
  durationMin: number;
  startPct: number;
  onEnded: () => void;
}) {
  const total = durationMin * 60;
  const [pos, setPos] = useState(() => Math.round((startPct / 100) * total));
  const [playing, setPlaying] = useState(false);
  const ended = useRef(false);
  const endedCb = useRef(onEnded);
  endedCb.current = onEnded;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setPos((p) => {
        const n = Math.min(total, p + 60);
        if (n >= total) {
          setPlaying(false);
          if (!ended.current) {
            ended.current = true;
            setTimeout(() => endedCb.current(), 0);
          }
        }
        return n;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [playing, total]);

  if (!hasVideo)
    return (
      <div className="flex aspect-video items-center justify-center bg-black">
        <VideoOff className="h-[34px] w-[34px] text-white/50" />
      </div>
    );

  return (
    <div className="relative aspect-video bg-black" dir="ltr">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-600/40 to-black" />
      <button
        aria-label={playing ? "إيقاف" : "تشغيل"}
        onClick={() => {
          if (pos >= total) {
            setPos(0);
            ended.current = false;
          }
          setPlaying(!playing);
        }}
        className="tap absolute inset-0 flex items-center justify-center"
      >
        {!playing && (
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur">
            <Play className="ms-1 h-7 w-7 fill-white" />
          </span>
        )}
      </button>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-6 text-white">
        <button aria-label={playing ? "إيقاف" : "تشغيل"} onClick={() => setPlaying(!playing)} className="tap">
          {playing ? <Pause className="h-4 w-4 fill-white" /> : <Play className="h-4 w-4 fill-white" />}
        </button>
        <span className="text-[10.5px] font-semibold tabular-nums">{fmt(pos)}</span>
        <div
          className="relative h-1 flex-1 cursor-pointer rounded-full bg-white/30"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setPos(Math.round(((e.clientX - r.left) / r.width) * total));
          }}
        >
          <div className="h-full rounded-full bg-brand-400" style={{ width: `${(pos / total) * 100}%` }} />
        </div>
        <span className="text-[10.5px] font-semibold tabular-nums">{fmt(total)}</span>
      </div>
    </div>
  );
}
