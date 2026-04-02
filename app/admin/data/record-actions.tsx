"use client";

import Link from "next/link";
import { useActionState, type FormEvent } from "react";

import {
  deleteHhvRecordAction,
  type DeleteHhvRecordActionState,
} from "./actions";

const initialState: DeleteHhvRecordActionState = {
  status: "idle",
};

type HhvRecordTableActionsProps = {
  recordId: number;
};

export function HhvRecordTableActions({ recordId }: HhvRecordTableActionsProps) {
  const [state, formAction, pending] = useActionState(
    deleteHhvRecordAction,
    initialState,
  );

  function handleDeleteSubmit(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm("Hapus data HHV ini?")) {
      event.preventDefault();
    }
  }

  return (
    <div className="flex min-w-[88px] flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        <Link
          href={`/admin/form?edit=${recordId}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-amber-600 shadow-sm transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
          aria-label="Edit data HHV"
          title="Edit data HHV"
        >
          <EditIcon />
        </Link>

        <form action={formAction} onSubmit={handleDeleteSubmit}>
          <input type="hidden" name="recordId" value={recordId} />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:text-slate-400"
            aria-label="Hapus data HHV"
            title="Hapus data HHV"
          >
            <TrashIcon />
          </button>
        </form>
      </div>

      {state.status === "error" ? (
        <p className="text-center text-[11px] text-rose-600">{state.message}</p>
      ) : null}
    </div>
  );
}

function EditIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 15.5h3l7.3-7.3a1.8 1.8 0 1 0-2.5-2.5L5 13v2.5Z" />
      <path d="m10.9 5.6 2.5 2.5" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 6.5h11" />
      <path d="M7.5 6.5V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.5" />
      <path d="M6.5 6.5l.6 8a1.2 1.2 0 0 0 1.2 1.1h3.4a1.2 1.2 0 0 0 1.2-1.1l.6-8" />
      <path d="M8.5 9.2v3.8M11.5 9.2v3.8" />
    </svg>
  );
}
