import { useState, type SubmitEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Layers2,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { api, message } from "./api";

export function Brand() {
  return (
    <div className="flex items-center gap-2.5 text-[22px] tracking-tight font-bold">
      <span className="grid place-items-center rounded-xl size-9 bg-primary text-white">
        <Layers2 size={23} />
      </span>
      OfferPath
    </div>
  );
}

function Hills() {
  return (
    <svg
      aria-hidden
      className="absolute bottom-0 w-full h-[49%] pointer-events-none"
      viewBox="0 0 1440 440"
      preserveAspectRatio="none"
    >
      <path
        fill="#c8daf6"
        d="M0 119L130 64 214 105 256 95 480 201 800 222 1100 142 1260 65 1300 77 1440 0V440H0Z"
      />
      <path
        fill="#a5c2ee"
        d="M0 34Q160 75 299 175L670 294 1024 187 1142 126 1204 139 1440 69V440H0Z"
      />
      <path
        fill="#7b9fd7"
        d="M0 134L105 160 205 212 246 207Q400 236 679 371L1050 274 1200 203 1275 193 1440 125V440H0Z"
      />
      <path
        fill="#527abc"
        d="M0 240Q267 265 497 370T1000 349L1440 220V440H0Z"
      />
      {[0, 1].map((side) => (
        <g
          key={side}
          transform={side ? "translate(1440 -22) scale(-1 1)" : ""}
          fill="#284c83"
        >
          <path d="M0 275Q230 351 530 450V480H0Z" />
          {Array.from({ length: 118 }, (_, i) => {
            const x = i * 4,
              h =
                (20 + Math.sin(i * 72) * 12 + Math.cos(i * 11) * 9) *
                (1 - i / 500);
            return (
              <path
                key={i}
                transform={
                  "translate(" +
                  x +
                  " " +
                  (281 + x * 0.33) +
                  ") scale(" +
                  h / 20 +
                  ")"
                }
                d="M0 -30L-4 -17H-2L-7 -8H-4L-10 2H10L4 -8H7L2 -17H4Z"
              />
            );
          })}
        </g>
      ))}
    </svg>
  );
}

export function Auth({
  onLogin,
  expired,
}: {
  onLogin: () => void;
  expired: boolean;
}) {
  const [signup, setSignup] = useState(false),
    [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(
      expired ? "Your session expired. Sign in again." : "",
    );
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const credentials = {
      email: String(data.get("email")).trim(),
      password: String(data.get("password")),
    };
    setBusy(true);
    setError("");
    try {
      if (signup) {
        await api.register({
          ...credentials,
          name: String(data.get("name")).trim(),
        });
        setSignup(false);
      }
      await api.login(credentials);
      onLogin();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth isolate relative min-h-dvh flex flex-col items-center justify-center px-4 py-12 gap-7">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute size-[10vw] rounded-full bg-[#ffcf9f] bottom-[31%] left-[13%]" />
        <Hills />
      </div>
      <Brand />
      <form
        onSubmit={submit}
        className="w-full max-w-[422px] rounded-2xl bg-white shadow-[0_12px_50px_#243e7120] p-7 sm:p-10 border border-white"
      >
        <h1>{signup ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 mb-7 text-muted-foreground">
          {signup
            ? "Start tracking your job applications."
            : "Sign in to manage your applications."}
        </p>
        <fieldset disabled={busy} className="space-y-5">
          {signup && (
            <label>
              Full name
              <div className="relative">
                <UserRound
                  className="absolute top-3.5 left-3 text-muted-foreground"
                  size={17}
                />
                <Input
                  name="name"
                  className="pl-10"
                  required
                  pattern=".*\S.*"
                  maxLength={50}
                  autoComplete="name"
                  placeholder="Full name"
                />
              </div>
            </label>
          )}
          <label>
            Email address
            <div className="relative">
              <Mail
                size={17}
                className="absolute top-3.5 left-3 text-muted-foreground"
              />
              <Input
                className="pl-10"
                type="email"
                required
                maxLength={100}
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>
          </label>
          <div className="relative">
            <label>
              Password
              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute top-3.5 left-3 text-muted-foreground"
                />
                <Input
                  className="px-10"
                  name="password"
                  required
                  type={visible ? "text" : "password"}
                  minLength={signup ? 8 : 1}
                  maxLength={signup ? 128 : undefined}
                  placeholder={
                    signup ? "At least 8 characters" : "Enter your password"
                  }
                  autoComplete={signup ? "new-password" : "current-password"}
                />
              </div>
            </label>
            <Button
              variant="ghost"
              type="button"
              className="absolute bottom-1 right-1 text-muted-foreground"
              size="icon"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <Button className="w-full h-11">
            {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
            <ArrowRight />
          </Button>
          <p className="text-center text-muted-foreground">
            {signup ? "Already registered?" : "New to OfferPath?"}{" "}
            <button
              type="button"
              className="text-primary font-semibold hover:underline"
              onClick={() => {
                setSignup(!signup);
                setError("");
                setVisible(false);
              }}
            >
              {signup ? "Sign in" : "Create account"}
            </button>
          </p>
        </fieldset>
      </form>
    </main>
  );
}
