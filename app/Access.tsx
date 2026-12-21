"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Button, Alert } from "@/components/ui/Button";
import { Logo, Library } from "@/components/ui/Logo";

export default function Access({
  mode,
  initialError = "",
}: {
  mode: "login" | "register" | "invite";
  initialError?: string;
}) {
  const register = mode === "register",
    invite = mode === "invite";
  const [state, set] = useState(invite ? "checking" : "ready"),
    [error, fail] = useState(initialError),
    [reveal, toggle] = useState(false),
    [password, passwordChanged] = useState("");
  const busy = state === "sending" || state === "google";
  const router = useRouter();
  useEffect(() => {
    if (!invite) return;
    let active = true;
    createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (active) set(data.session ? "ready" : "expired");
      })
      .catch(() => {
        if (active) set("expired");
      });
    return () => {
      active = false;
    };
  }, [invite]);
  async function submit(data?: FormData) {
    if (busy) return;
    set(data ? "sending" : "google");
    fail("");
    const auth = createClient().auth;
    try {
      if (!data) {
        const { error } = await auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: location.origin + "/auth/callback" },
        });
        if (error) throw error;
        return;
      }
      const email = String(data.get("email")).trim();
      if (invite) {
        const { error } = await auth.updateUser({ password });
        if (error) throw error;
      } else if (register) {
        const { data: result, error } = await auth.signUp({
          email,
          password,
          options: { data: { full_name: String(data.get("name")).trim() } },
        });
        if (error) throw error;
        if (!result.session) {
          set("confirm");
          return;
        }
      } else {
        const { error } = await auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.replace(register ? "/workspace/onboarding" : "/workspace");
    } catch (e) {
      set("ready");
      fail(e instanceof Error ? e.message : "Connection failed. Try again.");
    }
  }
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^a-z0-9]/i.test(password),
  ].filter(Boolean).length;
  return (
    <main className="access">
      <section>
        <Logo />
        <div className="accessForm stack">
          {state === "checking" ? (
            <p role="status">Checking invitation…</p>
          ) : state === "expired" || state === "confirm" ? (
            <>
              <h1>
                {state === "confirm"
                  ? "Check your email"
                  : "Invitation unavailable"}
              </h1>
              <p>
                {state === "confirm"
                  ? "Follow the confirmation link in your email to activate your account."
                  : "This invitation may have expired or already been used. Ask the owner for a new invitation."}
              </p>
              <Link href="/login" className="textLink">
                Back to sign in
              </Link>
            </>
          ) : (
            <>
              <h1>
                {invite
                  ? "Set your password"
                  : register
                    ? "Create an account"
                    : "Welcome back"}
              </h1>
              {invite ? (
                <p>Choose a password to finish joining your team.</p>
              ) : (
                <>
                  <Button
                    disabled={busy}
                    busy={state === "google"}
                    onClick={() => submit()}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden>
                      <path
                        fill="#4285F4"
                        d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h6a5.2 5.2 0 0 1-2.2 3.4v2.8h3.6c2.1-2 3.2-4.8 3.2-8.3"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c3 0 5.5-1 7.4-2.5l-3.6-2.8c-1 .6-2.3 1-3.8 1a6.7 6.7 0 0 1-6.3-4.6H2v2.8A11 11 0 0 0 12 23"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7H2a11 11 0 0 0 0 10z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.3c1.7 0 3.2.6 4.4 1.7l3.2-3A11 11 0 0 0 2 7l3.7 2.9A6.7 6.7 0 0 1 12 5.3"
                      />
                    </svg>
                    Continue with Google
                  </Button>
                  <div className="or">or</div>
                </>
              )}
              <form
                className="fields"
                onSubmit={(e) => {
                  e.preventDefault();
                  submit(new FormData(e.currentTarget));
                }}
              >
                {register && (
                  <label>
                    Full name
                    <input
                      name="name"
                      autoComplete="name"
                      required
                      pattern=".*\S.*"
                    />
                  </label>
                )}
                {!invite && (
                  <label>
                    Email address
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                    />
                  </label>
                )}
                <div>
                  <label htmlFor="password">Password</label>
                  <div className="password">
                    <input
                      id="password"
                      type={reveal ? "text" : "password"}
                      autoComplete={
                        mode === "login" ? "current-password" : "new-password"
                      }
                      value={password}
                      onChange={(e) => passwordChanged(e.target.value)}
                      minLength={mode === "login" ? undefined : 8}
                      required
                    />
                    <button
                      type="button"
                      className="icon"
                      aria-label={reveal ? "Hide password" : "Show password"}
                      onClick={() => toggle(!reveal)}
                    >
                      {reveal ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                  {mode !== "login" && (
                    <small aria-live="polite">
                      {password.length < 8
                        ? "At least 8 characters"
                        : "Password strength · " +
                          ["Weak", "Weak", "Fair", "Good", "Strong"][score]}
                    </small>
                  )}
                </div>
                <Alert>{error}</Alert>
                <Button
                  type="submit"
                  className="primary"
                  disabled={busy}
                  busy={state === "sending"}
                >
                  {invite
                    ? "Join workspace"
                    : register
                      ? "Create account"
                      : "Sign in"}
                </Button>
              </form>
              {!invite && (
                <p>
                  {register ? "Already have an account?" : "New to Bindery?"}{" "}
                  <Link
                    className="textLink"
                    href={register ? "/login" : "/register"}
                  >
                    {register ? "Sign in" : "Create an account"}
                  </Link>
                </p>
              )}
            </>
          )}
        </div>
      </section>
      <aside>
        <Library />
      </aside>
    </main>
  );
}
