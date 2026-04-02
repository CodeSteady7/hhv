import Link from "next/link";
import type { ReactNode } from "react";

import { logout } from "../actions";

type AdminShellProps = {
  user: {
    fullName: string;
    role: string;
  };
  title: string;
  breadcrumbLabel: string;
  activeNav: "form" | "data";
  children: ReactNode;
  headerAction?: ReactNode;
  footerBadge?: string;
};

const navItems = [
  {
    key: "form",
    href: "/admin/form",
    label: "Form Input",
  },
  {
    key: "data",
    href: "/admin/data",
    label: "Data HHV",
  },
] as const;

export function AdminShell({
  user,
  title,
  breadcrumbLabel,
  activeNav,
  children,
  headerAction,
  footerBadge = "HHV Admin",
}: AdminShellProps) {
  const currentYear = new Date().getFullYear();
  const firstName = user.fullName.split(" ")[0] ?? user.fullName;
  const initials = user.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <main className="flex min-h-screen flex-col bg-[#f4f7fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <label className="relative block w-full max-w-[260px]">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">
              <SearchIcon />
            </span>
            <input
              type="search"
              placeholder="Search"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-10 text-sm text-slate-700 shadow-sm outline-none transition focus:border-[#526ee4] focus:ring-4 focus:ring-[#526ee4]/10"
            />
            <span className="absolute inset-y-0 right-3 flex items-center text-slate-400">
              <GridIcon />
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <details className="relative">
              <summary className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-700 shadow-sm list-none [&::-webkit-details-marker]:hidden select-none transition hover:bg-slate-200">
                {initials || "AD"}
              </summary>
              <div className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                <div className="border-b border-slate-100 px-4 py-3">
                  <p className="text-sm font-semibold text-slate-800">{firstName}</p>
                  <p className="text-xs text-slate-500">{user.role}</p>
                </div>
                <form action={logout}>
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-red-600"
                  >
                    <LogoutIcon />
                    Logout
                  </button>
                </form>
              </div>
            </details>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
        <section className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-[#24345f]">
              {title}
            </h1>
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <span>Dashboard</span>
              <ChevronRightIcon />
              <span className="font-medium text-slate-700">{breadcrumbLabel}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {navItems.map((item) => {
                const isActive = item.key === activeNav;

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={
                      isActive
                        ? "inline-flex items-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900"
                        : "inline-flex items-center rounded-xl  border border-slate-200 px-4 py-2 text-sm font-semibold text-white shadow-sm"

                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {headerAction ? <div className="flex shrink-0">{headerAction}</div> : null}
        </section>

        {children}
      </div>

      <footer className="mt-auto border-t border-slate-200 bg-white/90">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-4 text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>HHV Datacenter Admin Panel</p>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
              {footerBadge}
            </span>
            <span>&copy; {currentYear} Secure internal access.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}

function SearchIcon() {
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
      <circle cx="8.5" cy="8.5" r="4.75" />
      <path d="m12 12 4 4" />
    </svg>
  );
}

function GridIcon() {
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
      <path d="M4 4h4v4H4zM12 4h4v4h-4zM4 12h4v4H4zM12 12h4v4h-4z" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-3.5 w-3.5 text-slate-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m8 5 5 5-5 5" />
    </svg>
  );
}

function LogoutIcon() {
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
      <path d="M7 3.5H4.5a1.5 1.5 0 0 0-1.5 1.5v10a1.5 1.5 0 0 0 1.5 1.5H7" />
      <path d="M13.5 13.5 17 10l-3.5-3.5M17 10H7" />
    </svg>
  );
}
