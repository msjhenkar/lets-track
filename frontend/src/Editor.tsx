import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { ExternalLink, Trash2, X } from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { api, message, stages, type Details, type Job } from "./api";

export function Editor({
  job,
  close,
  saved,
}: {
  job: Job | null;
  close: () => void;
  saved: (result: Job | null) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [deleting, setDeleting] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(
      new FormData(event.currentTarget),
    ) as unknown as Details;
    setBusy(true);
    setError("");
    try {
      if (deleting && job) {
        await api.remove(job.id);
        saved(null);
        return;
      }
      fields.company = fields.company.trim();
      fields.job_title = fields.job_title.trim();
      if (!fields.company || !fields.job_title)
        throw Error("Enter a job title and company.");
      if (fields.job_url && !/^https?:\/\//i.test(fields.job_url))
        throw Error("Use a link starting with https:// or http://.");
      saved(job ? await api.update(job.id, fields) : await api.create(fields));
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      aria-labelledby="editor-heading"
      className="m-auto max-h-[92dvh] w-[94%] max-w-lg rounded-2xl p-6 text-foreground backdrop:bg-slate-950/35"
    >
      <form onSubmit={submit}>
        <fieldset disabled={busy} className="grid gap-4">
          <div className="flex items-center justify-between">
            <h2 id="editor-heading" className="text-xl">
              {deleting
                ? "Delete application?"
                : job
                  ? "Edit application"
                  : "Add application"}
            </h2>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Close"
              onClick={close}
            >
              <X />
            </Button>
          </div>
          {deleting ? (
            <p>
              This will permanently remove {job?.job_title} at {job?.company}.
            </p>
          ) : (
            <>
              <label>
                Job title
                <Input
                  required
                  name="job_title"
                  maxLength={225}
                  defaultValue={job?.job_title}
                />
              </label>
              <label>
                Company
                <Input
                  required
                  name="company"
                  maxLength={100}
                  defaultValue={job?.company}
                />
              </label>
              <div className="grid sm:grid-cols-2 gap-4">
                <label>
                  Location
                  <Input
                    name="location"
                    maxLength={100}
                    defaultValue={job?.location}
                  />
                </label>
                <label>
                  Status
                  <select name="status" defaultValue={job?.status}>
                    {stages.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Source
                <Input
                  name="source"
                  maxLength={100}
                  placeholder="e.g. LinkedIn"
                  defaultValue={job?.source ?? ""}
                />
              </label>
              <div>
                <div className="flex justify-between mb-2">
                  <label htmlFor="url">Job URL</label>
                  {job && /^https?:\/\//i.test(job.job_url) && (
                    <a
                      className="inline-flex gap-1 items-center text-primary"
                      href={job.job_url}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Open posting <ExternalLink size={14} />
                    </a>
                  )}
                </div>
                <Input
                  id="url"
                  name="job_url"
                  type="url"
                  maxLength={500}
                  placeholder="https://"
                  defaultValue={job?.job_url}
                />
              </div>
              <label>
                Job description
                <textarea
                  name="job_description"
                  rows={4}
                  defaultValue={job?.job_description ?? ""}
                />
              </label>
            </>
          )}
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <div className="flex gap-2 justify-end mt-2">
            {job && !deleting && (
              <Button
                type="button"
                className="mr-auto text-destructive"
                variant="ghost"
                size="icon"
                aria-label="Delete application"
                onClick={() => {
                  setDeleting(true);
                  setError("");
                }}
              >
                <Trash2 />
              </Button>
            )}
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button
              key={String(deleting)}
              type="submit"
              variant={deleting ? "destructive" : "default"}
            >
              {busy
                ? "Please wait…"
                : deleting
                  ? "Delete"
                  : job
                    ? "Save changes"
                    : "Add application"}
            </Button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}
