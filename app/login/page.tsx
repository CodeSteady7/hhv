import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getUserSession } from "@/lib/auth/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Login",
  description: "Masuk ke portal operasional HHV Datacenter.",
};

export default async function LoginPage() {
  const session = await getUserSession();

  if (session) {
    redirect("/admin/form");
  }

  return (
    <main className="min-h-screen bg-slate-950">
      <div className="grid min-h-screen lg:grid-cols-[1.2fr_0.8fr]">
        <section className="relative min-h-[32vh] overflow-hidden lg:min-h-screen">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/images/img-mainoffice.jpeg')" }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(135deg,rgba(2,6,23,0.42),rgba(15,23,42,0.68))]"
          />
        </section>

        <section className="flex min-h-[68vh] items-center justify-center bg-[#ffffff] px-6 py-10 sm:px-10 lg:min-h-screen lg:px-14">
          <div className="w-full max-w-md rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_28px_90px_rgba(15,23,42,0.14)] sm:p-8">
            <div className="mb-8 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold tracking-[0.24em] text-white">
                HHV
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
                Login
              </h1>
            </div>

            <LoginForm />
          </div>
        </section>
      </div>
    </main>
  );
}
