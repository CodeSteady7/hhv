"use server";

import { redirect } from "next/navigation";

import { clearUserSession } from "@/lib/auth/session";

export async function logout() {
  await clearUserSession();
  redirect("/login");
}
