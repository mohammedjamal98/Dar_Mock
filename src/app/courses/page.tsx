"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookMarked, CircleCheckBig, GraduationCap, LibraryBig, Search, SearchX, Ticket } from "lucide-react";
import { subjects, type Subject } from "@/lib/mock";
import { useSession } from "@/lib/session";
import { useEntitlement } from "@/lib/entitlement";
import { allCourses, courseStageId, LEARNER_STAGE_ID, subjectToneOf } from "@/lib/data/learning";
import { CourseCard } from "@/components/CourseCard";
import { Button, Chip, EmptyState } from "@/components/ui";
import { LearningScreen, TextField } from "@/components/learning/LearningKit";

/**
 * The course catalog (`courses_screen.dart`): search, subject chips, an access
 * filter and a two-column grid.
 *
 * The stage filter is the thing to design around — a signed-in learner lands on
 * their own grade, so the default is made visible as the «كل المراحل» chip and
 * the empty state offers to lift it. Guests see every stage either way.
 *
 * Query params mirror the Flutter constructor: `?subject=<id>` pre-selects a
 * subject, `?allStages=1` starts with the stage filter lifted.
 */
export default function CoursesPage() {
  return (
    <Suspense fallback={<LearningScreen title="الكورسات">{null}</LearningScreen>}>
      <CoursesScreen />
    </Suspense>
  );
}

function SubjectChip({ subject, active, onClick }: { subject: Subject; active: boolean; onClick: () => void }) {
  const tone = subjectToneOf(subject.gradient);
  return (
    <button
      onClick={onClick}
      className={`tap inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-bold leading-tight ${
        active ? `${tone.solid} text-white` : `${tone.tint} text-ink`
      }`}
    >
      <span className={`h-[7px] w-[7px] rounded-full ${active ? "bg-white" : tone.dot}`} />
      {subject.name}
    </button>
  );
}

function ChipRow({ children }: { children: React.ReactNode }) {
  return <div className="no-scrollbar flex h-[34px] items-center gap-2 overflow-x-auto px-4">{children}</div>;
}

function CoursesScreen() {
  const params = useSearchParams();
  const { signedIn } = useSession();
  const { myCourses } = useEntitlement();

  const [query, setQuery] = useState("");
  const [subjectId, setSubjectId] = useState<string | null>(params.get("subject"));
  const [isFree, setIsFree] = useState<boolean | null>(null);
  const [allStages, setAllStages] = useState(params.get("allStages") === "1");
  const [myOnly, setMyOnly] = useState(false);
  // A sign-out leaves «كورساتي», whose route is signed-in only.
  const mine = myOnly && signedIn;

  const list = useMemo(() => {
    const q = query.trim();
    // «كورساتي» swaps the source, it is not another filter — and applies no stage filter.
    const source = mine
      ? myCourses.filter((c) => c.access !== "free")
      : allCourses.filter((c) => !signedIn || allStages || courseStageId(c) === LEARNER_STAGE_ID);
    return source.filter(
      (c) =>
        (!q || c.title.includes(q)) &&
        (!subjectId || c.subjectId === subjectId) &&
        (isFree === null || (c.access === "free") === isFree)
    );
  }, [query, subjectId, isFree, allStages, mine, myCourses, signedIn]);

  const filtered = subjectId !== null || isFree !== null || query.trim() !== "";

  return (
    <LearningScreen title="الكورسات">
      <div className="bg-surface-muted pb-1 pt-3">
        <div className="px-4">
          <TextField value={query} onChange={setQuery} placeholder="ابحث عن كورس..." icon={Search} />
        </div>
        <div className="mt-3 pb-2">
          <ChipRow>
            <Chip as="button" active={subjectId === null} onClick={() => setSubjectId(null)}>
              كل المواد
            </Chip>
            {subjects.map((s) => (
              <SubjectChip key={s.id} subject={s} active={subjectId === s.id} onClick={() => setSubjectId(s.id)} />
            ))}
          </ChipRow>
        </div>
        <ChipRow>
          {signedIn && (
            <Chip as="button" active={mine} onClick={() => setMyOnly(!mine)}>
              <CircleCheckBig className="h-3.5 w-3.5" /> كورساتي
            </Chip>
          )}
          <Chip as="button" active={isFree === null} onClick={() => setIsFree(null)}>
            كل الأنواع
          </Chip>
          <Chip as="button" active={isFree === true} onClick={() => setIsFree(isFree === true ? null : true)}>
            مجاني
          </Chip>
          <Chip as="button" active={isFree === false} onClick={() => setIsFree(isFree === false ? null : false)}>
            بكود
          </Chip>
          {!mine && (
            <Chip as="button" active={allStages} onClick={() => setAllStages(!allStages)}>
              <GraduationCap className="h-3.5 w-3.5" /> كل المراحل
            </Chip>
          )}
        </ChipRow>
      </div>

      {list.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 px-4 pb-6 pt-3">
          {list.map((c) => (
            <div key={c.id} className="h-[248px]">
              <CourseCard course={c} wide />
            </div>
          ))}
        </div>
      ) : mine ? (
        <div>
          <EmptyState
            icon={<BookMarked className="h-7 w-7" />}
            title={filtered ? "لا توجد نتائج" : "ما عندك كورسات مشتركة"}
            body={filtered ? "جرّب كلمات مختلفة أو أزل الفلاتر." : "فعّل كود الوصول من داخل الملزمة لتظهر كورساتك هنا."}
          />
          <div className="space-y-2.5 px-10 pb-8">
            {!filtered && (
              <Button href="/redeem" full>
                <Ticket className="h-[18px] w-[18px]" /> فعّل كود الوصول
              </Button>
            )}
            <Button variant="soft" full onClick={() => setMyOnly(false)}>
              <LibraryBig className="h-[18px] w-[18px]" /> تصفّح كل الكورسات
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <EmptyState icon={<SearchX className="h-7 w-7" />} title="لا توجد نتائج" body="جرّب كلمات مختلفة أو أزل الفلاتر." />
          {!allStages && (
            <div className="px-10 pb-8">
              <Button variant="soft" full onClick={() => setAllStages(true)}>
                <GraduationCap className="h-[18px] w-[18px]" /> اعرض كل المراحل
              </Button>
            </div>
          )}
        </div>
      )}
    </LearningScreen>
  );
}
