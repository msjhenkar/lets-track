import { useState } from "react";
import {
  BriefcaseBusiness,
  MessagesSquare,
  Trophy,
  ScanSearch,
  ChevronRight,
  GripVertical,
} from "lucide-react";
import { stages, type Stage, type Job } from "./api";
import { Card } from "./components/ui/card";
import { cn } from "./utils";

const colors: Record<Stage, string> = {
  Applied: "bg-blue-50 text-blue-700",
  Screening: "bg-amber-50 text-amber-800",
  Interview: "bg-violet-50 text-violet-700",
  Offer: "bg-emerald-50 text-emerald-700",
  Rejected: "bg-rose-50 text-rose-700",
  Withdrawn: "bg-slate-100 text-slate-600",
};
function Badge({ stage }: { stage: Stage }) {
  return (
    <span
      className={cn(
        "inline-flex gap-1.5 items-center w-fit text-xs font-medium px-2.5 py-1 rounded-full",
        colors[stage],
      )}
    >
      <span className="rounded-full bg-current size-1.5" />
      {stage}
    </span>
  );
}
function Role({ job }: { job: Job }) {
  return (
    <span className="min-w-0 block">
      <strong className="block font-semibold truncate">{job.job_title}</strong>
      <span className="block text-muted-foreground truncate mt-1">
        {[job.company, job.location].filter(Boolean).join(" · ")}
      </span>
    </span>
  );
}
type Props = { jobs: Job[]; edit: (job: Job) => void };
export function List({ jobs, edit }: Props) {
  return (
    <Card className="py-0 gap-0 divide-y overflow-hidden">
      <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_20px] gap-4 px-5 py-3 bg-slate-50 text-xs font-medium text-muted-foreground">
        <span>Role & company</span>
        <span>Status</span>
        <span>Source</span>
        <span>Date applied</span>
      </div>
      {jobs.map((job) => (
        <button
          key={job.id}
          onClick={() => edit(job)}
          className="grid grid-cols-[1fr_auto] md:grid-cols-[2fr_1fr_1fr_1fr_20px] items-center px-4 sm:px-5 py-4 gap-4 text-left hover:bg-slate-50"
        >
          <Role job={job} />
          <Badge stage={job.status} />
          <span className="hidden md:block truncate">{job.source || "—"}</span>
          <time className="hidden md:block text-muted-foreground">
            {job.date_applied
              ? new Date(job.date_applied).toLocaleDateString(undefined, {
                  dateStyle: "medium",
                })
              : "—"}
          </time>
          <ChevronRight className="hidden md:block text-slate-400" size={16} />
        </button>
      ))}
    </Card>
  );
}
export function Metrics({ jobs }: { jobs: Job[] }) {
  const metrics = [
    ["Applications", BriefcaseBusiness, null],
    ["Screening", ScanSearch, "Screening"],
    ["Interviews", MessagesSquare, "Interview"],
    ["Offers", Trophy, "Offer"],
  ] as const;
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
      {metrics.map(([label, Icon, stage]) => (
        <Card key={label} className="gap-3 p-4 sm:p-5">
          <div className="flex gap-2 items-center text-muted-foreground font-medium text-xs sm:text-sm">
            <Icon className="text-primary" size={17} />
            {label}
          </div>
          <strong className="text-3xl font-semibold">
            {stage
              ? jobs.filter((j) => j.status === stage).length
              : jobs.length}
          </strong>
        </Card>
      ))}
    </div>
  );
}
export function Board({
  jobs,
  edit,
  move,
  busy,
}: Props & { move: (job: Job, s: Stage) => void; busy: boolean }) {
  const [over, setOver] = useState<Stage | null>(null);
  return (
    <div className="grid grid-flow-col auto-cols-[260px] gap-4 overflow-x-auto pb-5 snap-x">
      {stages.map((s) => {
        const group = jobs.filter((j) => j.status === s);
        return (
          <section
            key={s}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(s);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setOver(null);
              const job = jobs.find(
                (j) => j.id === Number(e.dataTransfer.getData("text/plain")),
              );
              if (job) move(job, s);
            }}
            className={cn(
              "snap-start bg-slate-200/50 p-3 space-y-3 rounded-xl min-h-64",
              over === s && "bg-blue-100",
            )}
          >
            <h2 className="flex justify-between text-sm items-center">
              <Badge stage={s} />
              {group.length}
            </h2>
            {group.map((job) => (
              <Card
                key={job.id}
                draggable={!busy}
                onDragEnd={() => setOver(null)}
                onDragStart={(e) =>
                  e.dataTransfer.setData("text/plain", String(job.id))
                }
                className="p-4 gap-4 cursor-grab"
              >
                <button
                  className="text-left hover:text-primary flex gap-2 justify-between"
                  onClick={() => edit(job)}
                >
                  <Role job={job} />
                  <GripVertical size={16} className="text-slate-400 shrink-0" />
                </button>
                <select
                  disabled={busy}
                  className="text-xs"
                  aria-label={
                    "Status for " + job.job_title + " at " + job.company
                  }
                  value={s}
                  onChange={(e) => move(job, e.target.value as Stage)}
                >
                  {stages.map((stage) => (
                    <option key={stage}>{stage}</option>
                  ))}
                </select>
              </Card>
            ))}
          </section>
        );
      })}
    </div>
  );
}
function Bars({
  title,
  rows,
  total,
}: {
  title: string;
  rows: [string, number][];
  total: number;
}) {
  return (
    <Card className="p-6 gap-5">
      <h2>{title}</h2>
      {rows.map(([name, count]) => (
        <div key={name}>
          <div className="flex gap-2 justify-between mb-2">
            <span className="truncate">{name}</span>
            <b>{count}</b>
          </div>
          <div className="rounded-full h-2 bg-slate-100">
            <div
              className="rounded-full h-full bg-primary"
              style={{ width: (100 * count) / total + "%" }}
            />
          </div>
        </div>
      ))}
    </Card>
  );
}
export function Analytics({ jobs }: { jobs: Job[] }) {
  const sources = new Map<string, number>();
  for (const j of jobs) {
    const name = j.source?.trim() || "Unspecified";
    sources.set(name, (sources.get(name) || 0) + 1);
  }
  return (
    <div className="grid lg:grid-cols-2 items-start gap-5">
      <Bars
        title="Current stage"
        rows={stages.map((s) => [s, jobs.filter((j) => j.status === s).length])}
        total={jobs.length}
      />
      <Bars
        title="Applications by source"
        rows={[...sources].sort((a, b) => b[1] - a[1])}
        total={jobs.length}
      />
    </div>
  );
}
