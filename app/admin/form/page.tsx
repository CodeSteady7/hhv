import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { requireUserSession } from "@/lib/auth/session";
import { getHhvRecordById } from "@/lib/hhv-records";

import { AdminShell } from "../_components/admin-shell";
import { submitHhvForm, updateHhvForm } from "./actions";
import { HhvForm } from "./hhv-form";

export const metadata: Metadata = {
  title: "Admin Form",
  description: "Dashboard admin untuk input dan edit HHV tank.",
};

type AdminFormPageProps = {
  searchParams?: Promise<{
    edit?: string | string[];
  }>;
};

function getSearchValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0]?.trim() ?? "";
  }

  return typeof value === "string" ? value.trim() : "";
}

function getDateInputValue(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getTimeInputValue(date: Date) {
  return [
    String(date.getHours()).padStart(2, "0"),
    String(date.getMinutes()).padStart(2, "0"),
  ].join(":");
}

function formatHeaderDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function parseRecordId(value: string) {
  const parsedValue = Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    return null;
  }

  return parsedValue;
}

export default async function AdminFormPage({ searchParams }: AdminFormPageProps) {
  const user = await requireUserSession();

  if (user.role !== "admin") {
    redirect("/login");
  }

  const resolvedSearchParams = (await searchParams) ?? {};
  const editValue = getSearchValue(resolvedSearchParams.edit);
  const now = new Date();

  let mode: "create" | "edit" = "create";
  let title = "FORM HHV";
  let breadcrumbLabel = "Form";
  let footerBadge = "Tank Form";
  let headerActionLabel = "Lihat Data HHV";
  let defaultDateValue = getDateInputValue(now);
  let defaultTimeValue = getTimeInputValue(now);
  let defaultTank124Value = "";
  let defaultTank35Value = "";
  let updatedAt = formatHeaderDate(now);
  let submitAction = submitHhvForm;

  if (editValue) {
    const recordId = parseRecordId(editValue);

    if (!recordId) {
      notFound();
    }

    const record = await getHhvRecordById(recordId);

    if (!record) {
      notFound();
    }

    mode = "edit";
    title = "EDIT HHV";
    breadcrumbLabel = "Edit";
    footerBadge = "Tank Edit";
    headerActionLabel = "Kembali ke Data HHV";
    defaultDateValue = record.recordDate;
    defaultTimeValue = record.recordTime;
    defaultTank124Value = String(record.tank124hhv);
    defaultTank35Value = String(record.tank35hhv);
    updatedAt = formatHeaderDate(record.createdAt ? new Date(record.createdAt) : now);
    submitAction = updateHhvForm.bind(null, record.id);
  }

  return (
    <AdminShell
      user={user}
      title={title}
      breadcrumbLabel={breadcrumbLabel}
      activeNav="form"
      footerBadge={footerBadge}
      headerAction={
        <Link
          href="/admin/data"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-900"
        >
          {headerActionLabel}
        </Link>
      }
    >
      <HhvForm
        defaultDateValue={defaultDateValue}
        defaultTimeValue={defaultTimeValue}
        defaultTank124Value={defaultTank124Value}
        defaultTank35Value={defaultTank35Value}
        updatedAt={updatedAt}
        mode={mode}
        submitAction={submitAction}
      />
    </AdminShell>
  );
}
