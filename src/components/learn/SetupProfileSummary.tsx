"use client";

import { useEffect, useState } from "react";
import { Check, User } from "lucide-react";

const FORM_ID = "setup-profile-form";

type Picks = { name: string; age: string; goal: string; profession: string; wilaya: string };

export function SetupProfileSummary({
  labels,
  ageNames,
  goalNames,
}: {
  labels: {
    title: string;
    stage: string;
    goal: string;
    profession: string;
    wilaya: string;
    notSet: string;
    required: string;
    ready: string;
  };
  ageNames: Record<string, string>;
  goalNames: Record<string, string>;
}) {
  const [picks, setPicks] = useState<Picks>({ name: "", age: "", goal: "", profession: "", wilaya: "" });

  useEffect(() => {
    const form = document.getElementById(FORM_ID) as HTMLFormElement | null;
    if (!form) return;
    const sync = () => {
      const fd = new FormData(form);
      setPicks({
        name: String(fd.get("name") ?? "").trim(),
        age: String(fd.get("age") ?? ""),
        goal: String(fd.get("goal") ?? ""),
        profession: String(fd.get("profession") ?? "").trim(),
        wilaya: String(fd.get("wilaya") ?? ""),
      });
    };
    form.addEventListener("input", sync);
    form.addEventListener("change", sync);
    sync();
    return () => {
      form.removeEventListener("input", sync);
      form.removeEventListener("change", sync);
    };
  }, []);

  const picked = Number(!!picks.age) + Number(!!picks.goal);
  const ready = picked === 2;
  const initial = picks.name ? picks.name[0].toUpperCase() : null;

  const rows: [string, string][] = [
    [labels.stage, picks.age ? (ageNames[picks.age] ?? picks.age) : ""],
    [labels.goal, picks.goal ? (goalNames[picks.goal] ?? picks.goal) : ""],
    [labels.profession, picks.profession],
    [labels.wilaya, picks.wilaya],
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_1px_2px_rgba(20,20,20,0.05),0_16px_32px_-20px_rgba(20,20,20,0.3)]">
      <div className="flex items-center gap-3 border-b border-line bg-panel/60 px-5 py-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-sun">
          {initial ? <span className="text-[16px] font-bold">{initial}</span> : <User className="size-5" aria-hidden />}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold text-ink">{picks.name || labels.title}</p>
          <p className="text-[12px] font-medium text-muted">{labels.title}</p>
        </div>
        {ready && (
          <span className="ms-auto grid size-6 shrink-0 place-items-center rounded-full bg-sun text-ink" title={labels.ready}>
            <Check className="size-3.5" aria-hidden />
          </span>
        )}
      </div>
      <dl className="divide-y divide-line/70 px-5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 py-2.5 text-[13px]">
            <dt className="shrink-0 font-medium text-muted">{k}</dt>
            <dd className={`truncate font-semibold ${v ? "text-ink" : "text-muted/60"}`}>{v || labels.notSet}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-line bg-panel/40 px-5 py-4">
        <div className="mb-2 flex items-center justify-between text-[12px] font-semibold">
          <span className="text-muted">{labels.required}</span>
          <span className={ready ? "text-ink" : "text-muted"}>
            {picked}/2{ready ? ` · ${labels.ready}` : ""}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={picked} aria-valuemin={0} aria-valuemax={2} aria-label={labels.required}>
          <div className={`h-full rounded-full transition-[width] duration-300 ${ready ? "bg-ink" : "bg-ink/70"}`} style={{ width: `${(picked / 2) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
