import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { login } from "../lib/auth";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      await login(email, password);
      navigate({ to: "/" });
    } catch {
      setError("Invalid email or password");
    }
  }

  return (
    <div className="hero min-h-screen">
      <div className="card w-full max-w-sm bg-base-200 shadow-xl">
        <div className="card-body gap-6">
          <h1 className="text-headline-md font-bold text-center">Rep Sheet</h1>

          {error && (
            <div role="alert" className="alert alert-error alert-soft">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Email</legend>
              <input
                type="email"
                className="input w-full"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">Password</legend>
              <input
                type="password"
                className="input w-full"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </fieldset>

            <button type="submit" className="btn btn-primary w-full mt-2">
              Log in
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/login")({
  component: Login,
});
