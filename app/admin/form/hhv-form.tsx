"use client";

import { useActionState, useState } from "react";

import { type HhvFormActionState } from "./actions";

const initialState: HhvFormActionState = {
  status: "idle",
};

type HhvFormServerAction = (
  state: HhvFormActionState,
  formData: FormData,
) => Promise<HhvFormActionState>;

type HhvFormProps = {
  defaultDateValue: string;
  defaultTimeValue: string;
  defaultTank124Value: string;
  defaultTank35Value: string;
  updatedAt: string;
  mode: "create" | "edit";
  submitAction: HhvFormServerAction;
};

export function HhvForm({
  defaultDateValue,
  defaultTimeValue,
  defaultTank124Value,
  defaultTank35Value,
  updatedAt,
  mode,
  submitAction,
}: HhvFormProps) {
  const [state, formAction, pending] = useActionState(submitAction, initialState);
  const [recordDate, setRecordDate] = useState(defaultDateValue);
  const [recordTime, setRecordTime] = useState(defaultTimeValue);
  const [tank124hhv, setTank124hhv] = useState(defaultTank124Value);
  const [tank35hhv, setTank35hhv] = useState(defaultTank35Value);
  const isEditMode = mode === "edit";

  const metaFields = [
    {
      id: "recordDate",
      name: "recordDate",
      label: "Tanggal Input",
      description: "Pilih tanggal pencatatan HHV.",
      type: "date",
      value: recordDate,
      setValue: setRecordDate,
      iconClassName: "bg-[#fff1dc] text-[#d97706]",
      error: state.errors?.recordDate,
    },
    {
      id: "recordTime",
      name: "recordTime",
      label: "Jam Input",
      description: "Pilih jam pencatatan HHV.",
      type: "time",
      value: recordTime,
      setValue: setRecordTime,
      iconClassName: "bg-[#def5e8] text-[#0f9f6e]",
      error: state.errors?.recordTime,
    },
  ] as const;
  const tankFields = [
    {
      id: "tank124hhv",
      name: "tank124hhv",
      label: "Tank 1-2-4 HHV",
      value: tank124hhv,
      setValue: setTank124hhv,
      iconClassName: "bg-[#e8efff] text-[#526ee4]",
      error: state.errors?.tank124hhv,
    },
    {
      id: "tank35hhv",
      name: "tank35hhv",
      label: "Tank 3-5 HHV",
      value: tank35hhv,
      setValue: setTank35hhv,
      iconClassName: "bg-[#dff3ff] text-[#1d9bf0]",
      error: state.errors?.tank35hhv,
    },
  ] as const;
  const feedbackClassName =
    state.status === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : "border-rose-200 bg-rose-50 text-rose-700";
  const sectionTitle = isEditMode ? "HHV Edit Form" : "HHV Input Form";
  const sectionDescription = isEditMode
    ? "Perbarui data operasional HHV yang sudah tersimpan."
    : "Input operasional untuk kelompok tank HHV.";
  const submitLabel = pending
    ? "Menyimpan..."
    : isEditMode
      ? "Update HHV"
      : "Save HHV";

  return (
    <section className="mt-6 rounded-[14px] border border-slate-200 bg-white shadow-[0_16px_40px_rgba(148,163,184,0.14)]">
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h3 className="text-[1.7rem] font-semibold tracking-tight text-[#24345f]">
            {sectionTitle}
          </h3>
          <p className="mt-1 text-sm text-slate-500">{sectionDescription}</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
          <CalendarIcon />
          <span>{updatedAt}</span>
          <ChevronDownIcon />
        </div>
      </div>

      <form action={formAction} id="hhv-form">
        <div className="grid gap-5 p-5 sm:p-6 xl:grid-cols-2">
          {metaFields.map((field) => (
            <div
              key={field.id}
              className="rounded-[18px] border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${field.iconClassName}`}
                >
                  {field.type === "date" ? <CalendarIcon /> : <ClockIcon />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor={field.id}
                      className="text-base font-semibold tracking-tight text-slate-800"
                    >
                      {field.label}
                    </label>
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400 shadow-sm">
                      {field.type === "date" ? "DATE" : "TIME"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {field.description}
                  </p>
                  <input
                    id={field.id}
                    name={field.name}
                    type={field.type}
                    value={field.value}
                    onChange={(event) => field.setValue(event.target.value)}
                    aria-invalid={Boolean(field.error)}
                    className="mt-4 h-14 w-full rounded-none border border-slate-200 bg-white px-4 text-base text-slate-900 outline-none transition focus:border-[#526ee4] focus:ring-4 focus:ring-[#526ee4]/10"
                  />
                  {field.error ? (
                    <p className="mt-2 text-sm text-rose-600">{field.error}</p>
                  ) : null}
                </div>
              </div>
            </div>
          ))}

          {tankFields.map((field) => (
            <div
              key={field.id}
              className="rounded-[18px] border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${field.iconClassName}`}
                >
                  <TankIcon />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor={field.id}
                      className="text-base font-semibold tracking-tight text-slate-800"
                    >
                      {field.label}
                    </label>
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400 shadow-sm">
                      HHV
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    Masukkan nilai HHV terbaru.
                  </p>
                  <input
                    id={field.id}
                    name={field.name}
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    value={field.value}
                    onChange={(event) => field.setValue(event.target.value)}
                    aria-invalid={Boolean(field.error)}
                    placeholder="Masukkan nilai HHV"
                    className="mt-4 h-14 w-full rounded-none border border-slate-200 bg-white px-4 text-base text-slate-900 outline-none transition focus:border-[#526ee4] focus:ring-4 focus:ring-[#526ee4]/10"
                  />
                  {field.error ? (
                    <p className="mt-2 text-sm text-rose-600">{field.error}</p>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>

        {state.status !== "idle" ? (
          <div className="px-5 pb-5 sm:px-6">
            <div
              aria-live="polite"
              className={`rounded-2xl border px-4 py-3 text-sm ${feedbackClassName}`}
            >
              {state.message}
            </div>
          </div>
        ) : null}

        <div className="flex justify-end border-t border-slate-100 px-5 py-4 sm:px-6">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#526ee4] px-6 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(82,110,228,0.28)] transition hover:bg-[#425dcb] disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
          >
            {isEditMode ? <EditIcon /> : <PlusIcon />}
            {submitLabel}
          </button>
        </div>
      </form>
    </section>
  );
}

function CalendarIcon() {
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
      <rect x="3.5" y="4.5" width="13" height="12" rx="2.5" />
      <path d="M6.5 3.5v3M13.5 3.5v3M3.5 8.5h13" />
    </svg>
  );
}

function ChevronDownIcon() {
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
      <path d="m6 8 4 4 4-4" />
    </svg>
  );
}

function ClockIcon() {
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
      <circle cx="10" cy="10" r="6.5" />
      <path d="M10 6.8v3.7l2.6 1.6" />
    </svg>
  );
}

function TankIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5.5 4.5h9a1.5 1.5 0 0 1 1.5 1.5v7a2.5 2.5 0 0 1-2.5 2.5H6.5A2.5 2.5 0 0 1 4 13V6a1.5 1.5 0 0 1 1.5-1.5Z" />
      <path d="M8 4.5V3h4v1.5M7.5 9.5h5" />
    </svg>
  );
}

function PlusIcon() {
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
      <circle cx="10" cy="10" r="7" />
      <path d="M10 7v6M7 10h6" />
    </svg>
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
