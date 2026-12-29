"use client";
import { useState } from "react";
import ChildProfiles from "@/components/ChildProfiles";
import UploadButton from "@/components/UploadButton";

type Child = { id: string; name: string; grade: string };

export default function StudySection() {
  const [child, setChild] = useState<Child | null>(null);
  return (
    <>
      <ChildProfiles onSelect={setChild} />
      <p className="mt-4 text-lg font-bold text-violet-800">
        {child ? `Studying: ${child.name} • ${child.grade}` : "Pick a child above to see their notes."}
      </p>
      <UploadButton child={child} />
    </>
  );
}
