"use client";

import { useActionState, useState } from "react";

import { submitLogin, type LoginActionState } from "./actions";

const initialState: LoginActionState = {
  status: "idle",
};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(submitLogin, initialState);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const feedbackClassName =
    state.status === "success"
      ? "border-teal-200 bg-teal-50 text-teal-800"
      : "border-rose-200 bg-rose-50 text-rose-700";

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <label
          htmlFor="identifier"
          className="text-sm font-medium tracking-wide text-slate-700"
        >
          Username atau email
        </label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          aria-invalid={Boolean(state.errors?.identifier)}
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          placeholder="datacenter"
          className="h-13 w-full rounded-2xl border border-slate-200 bg-white/92 px-4 text-base text-slate-950 outline-none transition focus:border-slate-950 focus:ring-4 focus:ring-slate-200"
        />
        {state.errors?.identifier ? (
          <p className="text-sm text-rose-600">{state.errors.identifier}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <label
            htmlFor="password"
            className="text-sm font-medium tracking-wide text-slate-700"
          >
            Password
          </label>
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="text-sm font-medium text-teal-700 transition hover:text-teal-800"
          >
            {showPassword ? "Sembunyikan" : "Tampilkan"}
          </button>
        </div>
        <input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          aria-invalid={Boolean(state.errors?.password)}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-13 w-full rounded-2xl border border-slate-200 bg-white/92 px-4 text-base text-slate-950 outline-none transition focus:border-slate-950 focus:ring-4 focus:ring-slate-200"
        />
        {state.errors?.password ? (
          <p className="text-sm text-rose-600">{state.errors.password}</p>
        ) : null}
      </div>

      {state.status !== "idle" ? (
        <div
          aria-live="polite"
          className={`rounded-2xl border px-4 py-3 text-sm leading-6 ${feedbackClassName}`}
        >
          {state.message}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="flex h-13 w-full items-center justify-center rounded-2xl bg-slate-950 px-5 text-base font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {pending ? "Memproses..." : "Masuk"}
      </button>
    </form>
  );
}
