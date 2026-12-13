"use client";

import { allTeachers, copy } from "@/lib/data/store";
import { GridHeader } from "@/components/CatalogHeaders";
import { TeacherCard } from "@/components/TeacherCard";

/** The app's `TeachersBrowseScreen` — an `EntityGridScreen` of teacher poster cards. */
export default function TeachersScreen() {
  return (
    <div className="flex h-full flex-col bg-surface">
      <GridHeader title={copy.teachers} />
      <div className="scroll-area flex-1">
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 px-3 pb-6 pt-2">
          {allTeachers.map((t) => (
            <TeacherCard key={t.id} teacher={t} wide />
          ))}
        </div>
      </div>
    </div>
  );
}
