import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { requireUserSession } from "@/lib/auth/session";
import { listHhvRecords } from "@/lib/hhv-records";

import { AdminShell } from "../_components/admin-shell";
import { HhvRecordTableActions } from "./record-actions";

export const metadata: Metadata = {
  title: "Data HHV",
  description: "Tabel data hasil input HHV dari admin.",
};

type AdminDataPageProps = {
  searchParams?: Promise<{
    q?: string | string[];
  }>;
};

function getSearchValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0]?.trim() ?? "";
  }

  return typeof value === "string" ? value.trim() : "";
}

function formatDate(dateValue: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateValue}T00:00:00`));
}

function formatDateTime(dateValue: string | null) {
  if (!dateValue) {
    return "Belum ada data";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateValue));
}

function formatNumber(value: number | null) {
  if (value === null) {
    return "0";
  }

  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default async function AdminDataPage({ searchParams }: AdminDataPageProps) {
  const user = await requireUserSession();

  if (user.role !== "admin") {
    redirect("/login");
  }

  const resolvedSearchParams = (await searchParams) ?? {};
  const search = getSearchValue(resolvedSearchParams.q);

  let records = [] as Awaited<ReturnType<typeof listHhvRecords>>;
  let dataError: string | null = null;

  try {
    records = await listHhvRecords({ search, limit: 100 });
  } catch (error) {
    console.error("Failed to load HHV records.", error);
    dataError =
      "Data HHV belum bisa dimuat. Periksa koneksi SQL Server atau struktur tabel hhv_records.";
  }

  return (
    <AdminShell
      user={user}
      title="DATA HHV"
      breadcrumbLabel="Data"
      activeNav="data"
      footerBadge="HHV Table"
      headerAction={
        <Link
          href="/admin/form"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#526ee4] px-5 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(82,110,228,0.28)] transition hover:bg-[#425dcb]"
        >
          Input HHV Baru
        </Link>
      }
    >
      <section className="mt-6 rounded-[14px] border border-slate-200 bg-white shadow-[0_16px_40px_rgba(148,163,184,0.14)]">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-[1.7rem] font-semibold tracking-tight text-[#24345f]">
              Tabel Input HHV
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Menampilkan 100 data terbaru dari hasil input admin.
            </p>
          </div>

          <form className="flex w-full max-w-xl flex-col gap-3 sm:flex-row" method="get">
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Cari nama input atau tanggal yyyy-mm-dd"
              className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-[#526ee4] focus:ring-4 focus:ring-[#526ee4]/10"
            />
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[#24345f] px-5 text-sm font-semibold text-white transition hover:bg-[#1b2749]"
            >
              Cari
            </button>
            <Link
              href="/admin/data"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900"
            >
              Reset
            </Link>
          </form>
        </div>

        {dataError ? (
          <div className="px-5 py-6 sm:px-6">
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {dataError}
            </div>
          </div>
        ) : records.length === 0 ? (
          <div className="px-5 py-12 text-center sm:px-6">
            <h3 className="text-lg font-semibold text-slate-800">Belum ada data HHV</h3>
            <p className="mt-2 text-sm text-slate-500">
              {search
                ? "Tidak ada hasil yang cocok dengan kata kunci pencarian."
                : "Mulai input data dari halaman form agar tabel ini terisi."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-700">
              <thead className="bg-slate-50 text-xs uppercase tracking-[0.16em] text-slate-500">
                <tr>
                  <th className="px-5 py-4 text-left font-semibold">No</th>
                  <th className="px-5 py-4 text-left font-semibold">Tanggal</th>
                  <th className="px-5 py-4 text-left font-semibold">Jam</th>
                  <th className="px-5 py-4 text-left font-semibold">Tank 1-2-4</th>
                  <th className="px-5 py-4 text-left font-semibold">Tank 3-5</th>
                  <th className="px-5 py-4 text-left font-semibold">Input By</th>
                  <th className="px-5 py-4 text-left font-semibold">Tersimpan</th>
                  <th className="px-5 py-4 text-center font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {records.map((record, index) => (
                  <tr key={record.id} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-4 font-medium text-slate-900">{index + 1}</td>
                    <td className="px-5 py-4">{formatDate(record.recordDate)}</td>
                    <td className="px-5 py-4">{record.recordTime}</td>
                    <td className="px-5 py-4">{formatNumber(record.tank124hhv)}</td>
                    <td className="px-5 py-4">{formatNumber(record.tank35hhv)}</td>
                    <td className="px-5 py-4">{record.createdByName}</td>
                    <td className="px-5 py-4">{formatDateTime(record.createdAt)}</td>
                    <td className="px-5 py-4 align-top">
                      <HhvRecordTableActions recordId={record.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
