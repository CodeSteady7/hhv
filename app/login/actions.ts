"use server";

import { redirect } from "next/navigation";

import { createUserSession } from "@/lib/auth/session";
import { authenticateUser } from "@/lib/auth/users";

export type LoginActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: {
    identifier?: string;
    password?: string;
  };
};

function getFieldValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export async function submitLogin(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const identifier = getFieldValue(formData.get("identifier")).toLowerCase();
  const password = getFieldValue(formData.get("password"));
  const errors: NonNullable<LoginActionState["errors"]> = {};

  if (!identifier) {
    errors.identifier = "Username atau email wajib diisi.";
  } else if (identifier.length < 3) {
    errors.identifier = "Username atau email minimal 3 karakter.";
  }

  if (!password) {
    errors.password = "Password wajib diisi.";
  } else if (password.length < 8) {
    errors.password = "Password minimal 8 karakter.";
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Periksa kembali kredensial yang Anda masukkan.",
      errors,
    };
  }

  let authenticatedUser;

  try {
    authenticatedUser = await authenticateUser(identifier, password);
  } catch (error) {
    console.error("Auth login failed.", error);

    return {
      status: "error",
      message:
        "Autentikasi tidak bisa diproses saat ini. Periksa konfigurasi auth dan koneksi database.",
    };
  }

  if (!authenticatedUser) {
    return {
      status: "error",
      message: "Email atau password tidak valid.",
    };
  }

  await createUserSession({
    userId: authenticatedUser.id,
    email: authenticatedUser.email,
    fullName: authenticatedUser.fullName,
    role: authenticatedUser.role,
  });

  redirect("/admin/form");
}
