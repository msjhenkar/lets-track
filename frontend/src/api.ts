export const stages = [
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
] as const;
export type Stage = (typeof stages)[number];
export type Details = {
  company: string;
  job_title: string;
  location: string;
  source: string | null;
  job_url: string;
  job_description: string | null;
  status: Stage;
};
export type Job = Details & {
  id: number;
  date_applied: string | null;
  updated_at: string | null;
};
export type Profile = { user_id: number; name: string; email: string };
type Credentials = { email: string; password: string };
const key = "offerpath.access";
export const session = {
  token: () => sessionStorage.getItem(key),
  clear: () => sessionStorage.removeItem(key),
};

async function request<T>(
  path: string,
  method = "GET",
  data?: object,
): Promise<T> {
  const token = session.token();
  let response: Response;
  try {
    response = await fetch("/api" + path, {
      method,
      headers: {
        ...(data && { "Content-Type": "application/json" }),
        ...(token && { Authorization: "Bearer " + token }),
      },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw Error(
      "Could not reach OfferPath. Check the local server and try again.",
    );
  }
  const body = await response.json().catch(() => null);
  if (response.status === 401 && token && token === session.token()) {
    session.clear();
    window.dispatchEvent(new Event("session-expired"));
  }
  if (!response.ok || !body)
    throw Error(
      typeof body?.detail === "string"
        ? body.detail
        : "Request failed. Check that Spring Boot is running on port 8000.",
    );
  return body;
}
export const api = {
  register: (data: Credentials & { name: string }) =>
    request("/auth/register", "POST", data),
  async login(data: Credentials) {
    const result = await request<{ access_token: string }>(
      "/auth/login",
      "POST",
      data,
    );
    sessionStorage.setItem(key, result.access_token);
  },
  profile: () => request<Profile>("/auth/test-auth"),
  list: () => request<Job[]>("/applications"),
  create: (data: Details) => request<Job>("/applications", "POST", data),
  update: (id: number, data: Partial<Details>) =>
    request<Job>("/applications/" + id, "PATCH", data),
  remove: (id: number) => request("/applications/" + id, "DELETE"),
};
export const message = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong. Try again.";
