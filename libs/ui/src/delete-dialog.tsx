"use client";

import { useRef, useState, useTransition } from "react";
import { Icon } from "./icon";
import type { FormAction } from "./types";

export type DeleteDialogProps = {
  id: number;
  title: string;
  csrf: string;
  action: FormAction;
};

export function DeleteDialog({ id, title, csrf, action }: DeleteDialogProps) {
  const dialog = useRef<HTMLDialogElement | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const open = (): void => {
    setError("");
    dialog.current?.showModal();
  };

  const close = (): void => {
    dialog.current?.close();
  };

  const remove = (): void => {
    if (pending) return;
    setError("");
    const form = new FormData();
    form.set("_csrf", csrf);
    startTransition(async () => {
      const result = await action(form);
      if (!result) return;
      if (result.errors?.length) setError(result.errors.join(" "));
      else if (result.message) setError(result.message);
    });
  };

  return (
    <>
      <button className="icon-button icon-button--danger" type="button" title="Видалити" onClick={open}>
        <Icon name="trash" />
        <span className="visually-hidden">Видалити «{title}»</span>
      </button>

      <dialog ref={dialog} className="dialog" aria-labelledby={`delete-title-${id}`}>
        <h2 id={`delete-title-${id}`}>Видалити проєкт?</h2>
        <p>«{title}» буде видалено разом із зображенням. Дію не можна скасувати.</p>
        {error ? <p className="field__hint">{error}</p> : null}
        <div className="dialog__actions">
          <button className="button button--danger" type="button" disabled={pending} onClick={remove}>
            Видалити
          </button>
          <button className="button button--ghost" type="button" onClick={close}>
            Скасувати
          </button>
        </div>
      </dialog>
    </>
  );
}
