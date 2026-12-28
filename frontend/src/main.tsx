import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  ChartColumn,
  Columns3,
  MessagesSquare,
  Plus,
  Search,
  LogOut,
  LoaderCircle,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import {
  api,
  message,
  session,
  stages,
  type Profile,
  type Job,
  type Stage,
} from "./api";
import { Auth, Brand } from "./Auth";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Card } from "./components/ui/card";
import { Editor } from "./Editor";
import { Analytics, Board, List, Metrics } from "./Views";
import "./style.css";

const pages = {
  Dashboard: LayoutDashboard,
  Applications: BriefcaseBusiness,
  Kanban: Columns3,
  Interviews: MessagesSquare,
  Analytics: ChartColumn,
};
type Page = keyof typeof pages;

function Workspace({ logout }: { logout: () => void }) {
  const [page, setPage] = useState<Page>("Dashboard");
  const [profile, setProfile] = useState<Profile>();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editing, setEditing] = useState<Job | null>();
  const [search, setSearch] = useState(""),
    [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function load() {
    setLoading(true);
    setError("");
    try {
      const user = await api.profile();
      const records = await api.list();
      setJobs(records.reverse());
      setProfile(user);
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  function navigate(next: Page) {
    setPage(next);
    setSearch("");
    setFilter("");
  }
  async function move(job: Job, status: Stage) {
    if (busy || job.status === status) return;
    setBusy(true);
    setError("");
    try {
      const result = await api.update(job.id, { status });
      setJobs((old) => old.map((j) => (j.id === job.id ? result : j)));
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  const dashboard = page === "Dashboard",
    analytics = page === "Analytics",
    interviews = page === "Interviews";
  const shown = jobs.filter(
    (j) =>
      (!interviews || j.status === "Interview") &&
      (!filter || j.status === filter) &&
      [j.job_title, j.company, j.location, j.source]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <div className="lg:flex min-h-dvh">
      <aside className="bg-white border-b lg:border-r lg:sticky lg:top-0 lg:h-dvh flex flex-col lg:w-60 shrink-0 px-4 py-4 lg:py-7">
        <div className="flex justify-between lg:px-2">
          <Brand />
          <Button variant="ghost" className="lg:hidden" onClick={logout}>
            <LogOut />
            Sign out
          </Button>
        </div>
        <nav className="flex gap-1 overflow-x-auto mt-4 lg:mt-10 lg:flex-col">
          {(Object.keys(pages) as Page[]).map((name) => {
            const Icon = pages[name];
            return (
              <Button
                key={name}
                variant="ghost"
                aria-current={name === page ? "page" : undefined}
                className="justify-start gap-3 h-10 text-muted-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
                onClick={() => navigate(name)}
              >
                <Icon />
                {name}
              </Button>
            );
          })}
        </nav>
        <div className="hidden lg:block mt-auto border-t pt-5 px-2">
          <p className="font-semibold truncate">{profile?.name}</p>
          <p className="text-xs text-muted-foreground truncate mb-3">
            {profile?.email}
          </p>
          <Button variant="ghost" className="-ml-3" onClick={logout}>
            <LogOut />
            Sign out
          </Button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-7 sm:p-8 xl:p-11">
        <div className="max-w-7xl mx-auto space-y-6">
          <header className="flex gap-3 justify-between items-center flex-wrap">
            <h1>{page === "Kanban" ? "Kanban board" : page}</h1>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Refresh"
                disabled={loading || busy}
                onClick={load}
              >
                <RefreshCw />
              </Button>
              <Button
                disabled={!profile || loading || busy}
                onClick={() => setEditing(null)}
              >
                <Plus />
                Add application
              </Button>
            </div>
          </header>
          {error && (
            <p
              role="alert"
              className="text-destructive bg-rose-50 p-4 rounded-lg"
            >
              {error}{" "}
              <button className="underline" onClick={load}>
                Reload
              </button>
            </p>
          )}
          {loading ? (
            <p role="status" className="flex gap-2">
              <LoaderCircle className="animate-spin" size={18} />
              Loading applications…
            </p>
          ) : (
            profile && (
              <>
                {(dashboard || analytics) && <Metrics jobs={jobs} />}
                {dashboard && (
                  <div className="flex justify-between items-center">
                    <h2>Recent applications</h2>
                    <Button
                      variant="ghost"
                      className="text-primary"
                      onClick={() => navigate("Applications")}
                    >
                      View all
                      <ArrowRight />
                    </Button>
                  </div>
                )}
                {!dashboard && !analytics && (
                  <div className="flex flex-wrap gap-3">
                    <div className="relative flex-1 min-w-48 max-w-md">
                      <Search
                        size={16}
                        className="absolute top-2.5 left-3 text-muted-foreground"
                      />
                      <Input
                        aria-label="Search"
                        type="search"
                        className="pl-9"
                        placeholder="Search roles, companies, locations…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    {page === "Applications" && (
                      <select
                        aria-label="Filter by stage"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                      >
                        <option value="">All stages</option>
                        {stages.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    )}
                  </div>
                )}
                {!shown.length ? (
                  <Card className="items-center text-center py-14 gap-3 px-4">
                    <BriefcaseBusiness className="text-muted-foreground" />
                    <h2>
                      {!jobs.length
                        ? "No applications yet"
                        : search || filter
                          ? "No matching applications"
                          : "No applications in the interview stage"}
                    </h2>
                    {!jobs.length ? (
                      <p>
                        Add your first application to start tracking it here.
                      </p>
                    ) : search || filter ? (
                      <Button variant="outline" onClick={() => navigate(page)}>
                        Clear filters
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        onClick={() => navigate("Applications")}
                      >
                        View applications
                      </Button>
                    )}
                  </Card>
                ) : analytics ? (
                  <Analytics jobs={jobs} />
                ) : page === "Kanban" ? (
                  <Board
                    jobs={shown}
                    move={move}
                    busy={busy}
                    edit={(j) => {
                      if (!busy) setEditing(j);
                    }}
                  />
                ) : (
                  <List
                    jobs={dashboard ? shown.slice(0, 6) : shown}
                    edit={setEditing}
                  />
                )}
              </>
            )
          )}
        </div>
      </main>
      {editing !== undefined && (
        <Editor
          job={editing}
          close={() => setEditing(undefined)}
          saved={(result) => {
            if (!result)
              setJobs((old) => old.filter((j) => j.id !== editing?.id));
            else if (editing)
              setJobs((old) =>
                old.map((j) => (j.id === result.id ? result : j)),
              );
            else {
              setJobs((old) => [result, ...old]);
              navigate("Applications");
            }
            setEditing(undefined);
          }}
        />
      )}
    </div>
  );
}

function App() {
  const [active, setActive] = useState(!!session.token()),
    [expired, setExpired] = useState(false);
  useEffect(() => {
    function expire() {
      setExpired(true);
      setActive(false);
    }
    window.addEventListener("session-expired", expire);
    return () => window.removeEventListener("session-expired", expire);
  }, []);
  return active ? (
    <Workspace
      logout={() => {
        session.clear();
        setActive(false);
      }}
    />
  ) : (
    <Auth
      expired={expired}
      onLogin={() => {
        setExpired(false);
        setActive(true);
      }}
    />
  );
}
createRoot(document.getElementById("root")!).render(<App />);
