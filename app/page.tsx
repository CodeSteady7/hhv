import { redirect } from "next/navigation";

import { getUserSession } from "@/lib/auth/session";

export default async function Home() {
  const session = await getUserSession();

  redirect(session ? "/admin/form" : "/login");
}
