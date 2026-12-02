import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { requestCode, verifyCode } from "@/api/auth";
import { ApiError } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSessionStore } from "@/store/sessionStore";

const FRIENDLY_ERRORS: Record<string, string> = {
  rate_limited: "Wait a minute before asking for a new code.",
  invalid_code: "Wrong or expired code.",
  email_unavailable: "Email service is down, try again later.",
};

function errorMessage(err: unknown) {
  if (err instanceof ApiError) return FRIENDLY_ERRORS[err.code] ?? err.message;
  return "Something went wrong.";
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = useSessionStore((state) => state.session);
  const setSession = useSessionStore((state) => state.setSession);

  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from ?? "/editor";

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await requestCode(email);
      setCode("");
      setCooldown(60);
      setStep("code");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function submitCode(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setSession(await verifyCode(email, code));
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  }

  function changeEmail() {
    setStep("email");
    setError(null);
  }

  if (session) {
    return (
      <div className="mx-auto grid max-w-sm gap-3">
        <p>Logged in as {session.user.email}.</p>
        <Link to="/editor" className="underline">
          Go to the editor
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-8 grid max-w-sm gap-4 rounded-xl border p-6">
      <h1 className="text-2xl font-bold">Log in</h1>
      {step === "email" ? (
        <form onSubmit={sendCode} className="grid gap-3">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" disabled={loading || !email}>
            {loading ? "Sending…" : "Send code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={submitCode} className="grid gap-3">
          <p className="text-sm text-muted-foreground">
            We sent a 6-digit code to {email}.
          </p>
          <Label htmlFor="code">Code</Label>
          <Input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          <Button type="submit" disabled={loading || code.length !== 6}>
            {loading ? "Checking…" : "Log in"}
          </Button>
          <div className="flex justify-between text-sm">
            <button
              type="button"
              className="underline disabled:no-underline disabled:opacity-50"
              disabled={loading || cooldown > 0}
              onClick={() => sendCode()}
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
            </button>
            <button type="button" className="underline" onClick={changeEmail}>
              Use another email
            </button>
          </div>
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
