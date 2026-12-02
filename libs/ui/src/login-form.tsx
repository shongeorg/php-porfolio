"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Icon } from "./icon";
import type { FormAction } from "./types";

export type LoginFormProps = {
  csrf: string;
  next: string;
  action: FormAction;
  initialUsername?: string;
};

export function LoginForm({ csrf, next, action, initialUsername = "admin" }: LoginFormProps) {
  const [username, setUsername] = useState(initialUsername);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    setError("");
    startTransition(async () => {
      const result = await action(new FormData(form));
      if (result?.message) setError(result.message);
      else if (result?.errors?.length) setError(result.errors.join(" "));
    });
  };

  return (
    <section className="auth">
      <div className="auth__card">
        <p className="eyebrow">Адмінка</p>
        <h1>Вхід</h1>
        <p className="muted">
          Демо-доступ: <code>admin</code> / <code>admin</code>.
        </p>

        {error ? (
          <div className="flash flash--error" role="alert">
            <Icon name="close" />
            <span>{error}</span>
          </div>
        ) : null}

        <form className="form" method="post" onSubmit={submit}>
          <input type="hidden" name="_csrf" value={csrf} />
          <input type="hidden" name="next" value={next} />
          <div className="field">
            <label htmlFor="username">Логін</label>
            <input
              id="username"
              name="username"
              autoComplete="username"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <button className="button" type="submit" disabled={pending}>
            Увійти <Icon name="arrow" />
          </button>
        </form>
      </div>
    </section>
  );
}
