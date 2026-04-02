"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUserSession } from "@/lib/auth/session";
import { deleteHhvRecord } from "@/lib/hhv-records";

export type DeleteHhvRecordActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

function parseRecordId(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return null;
  }

  const parsedValue = Number(value.trim());

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    return null;
  }

  return parsedValue;
}

export async function deleteHhvRecordAction(
  _prevState: DeleteHhvRecordActionState,
  formData: FormData,
): Promise<DeleteHhvRecordActionState> {
  const user = await requireUserSession();

  if (user.role !== "admin") {
    redirect("/login");
  }

  const recordId = parseRecordId(formData.get("recordId"));

  if (!recordId) {
    return {
      status: "error",
      message: "ID data HHV tidak valid.",
    };
  }

  try {
    const deleted = await deleteHhvRecord(recordId);

    if (!deleted) {
      return {
        status: "error",
        message: "Data HHV tidak ditemukan atau sudah dihapus.",
      };
    }
  } catch (error) {
    console.error("HHV record delete failed.", error);

    return {
      status: "error",
      message:
        "Data HHV gagal dihapus. Periksa koneksi SQL Server dan struktur tabel.",
    };
  }

  revalidatePath("/admin/data");
  revalidatePath("/admin/form");

  return {
    status: "success",
    message: "Data HHV berhasil dihapus.",
  };
}
