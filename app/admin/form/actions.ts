"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUserSession } from "@/lib/auth/session";
import {
  createHhvRecord,
  updateHhvRecord,
  type HhvRecordInput,
} from "@/lib/hhv-records";

export type HhvFormActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: {
    recordDate?: string;
    recordTime?: string;
    tank124hhv?: string;
    tank35hhv?: string;
  };
};

type ValidatedHhvFormData = {
  data: HhvRecordInput | null;
  errors: NonNullable<HhvFormActionState["errors"]>;
};

function getFieldValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidDateInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
}

function isValidTimeInput(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function isValidRecordId(value: number) {
  return Number.isInteger(value) && value > 0;
}

function parseDecimalInput(value: string) {
  if (!value) {
    return null;
  }

  const normalizedValue = value.replace(",", ".");
  const parsedValue = Number(normalizedValue);

  if (!Number.isFinite(parsedValue)) {
    return null;
  }

  return parsedValue;
}

function validateHhvFormData(formData: FormData): ValidatedHhvFormData {
  const recordDate = getFieldValue(formData.get("recordDate"));
  const recordTime = getFieldValue(formData.get("recordTime"));
  const tank124hhvRaw = getFieldValue(formData.get("tank124hhv"));
  const tank35hhvRaw = getFieldValue(formData.get("tank35hhv"));
  const tank124hhv = parseDecimalInput(tank124hhvRaw);
  const tank35hhv = parseDecimalInput(tank35hhvRaw);
  const errors: NonNullable<HhvFormActionState["errors"]> = {};

  if (!recordDate) {
    errors.recordDate = "Tanggal input wajib diisi.";
  } else if (!isValidDateInput(recordDate)) {
    errors.recordDate = "Format tanggal tidak valid.";
  }

  if (!recordTime) {
    errors.recordTime = "Jam input wajib diisi.";
  } else if (!isValidTimeInput(recordTime)) {
    errors.recordTime = "Format jam tidak valid.";
  }

  if (!tank124hhvRaw) {
    errors.tank124hhv = "Nilai Tank 1-2-4 HHV wajib diisi.";
  } else if (tank124hhv === null) {
    errors.tank124hhv = "Nilai Tank 1-2-4 HHV harus berupa angka.";
  } else if (tank124hhv < 0) {
    errors.tank124hhv = "Nilai Tank 1-2-4 HHV tidak boleh negatif.";
  }

  if (!tank35hhvRaw) {
    errors.tank35hhv = "Nilai Tank 3-5 HHV wajib diisi.";
  } else if (tank35hhv === null) {
    errors.tank35hhv = "Nilai Tank 3-5 HHV harus berupa angka.";
  } else if (tank35hhv < 0) {
    errors.tank35hhv = "Nilai Tank 3-5 HHV tidak boleh negatif.";
  }

  if (Object.keys(errors).length > 0) {
    return {
      data: null,
      errors,
    };
  }

  return {
    data: {
      recordDate,
      recordTime,
      tank124hhv: tank124hhv as number,
      tank35hhv: tank35hhv as number,
    },
    errors,
  };
}

async function requireAdminSession() {
  const user = await requireUserSession();

  if (user.role !== "admin") {
    redirect("/login");
  }

  return user;
}

export async function submitHhvForm(
  _prevState: HhvFormActionState,
  formData: FormData,
): Promise<HhvFormActionState> {
  const user = await requireAdminSession();
  const { data, errors } = validateHhvFormData(formData);

  if (!data) {
    return {
      status: "error",
      message: "Periksa kembali input HHV sebelum disimpan.",
      errors,
    };
  }

  try {
    await createHhvRecord({
      ...data,
      createdByUserId: user.userId,
      createdByName: user.fullName,
    });
  } catch (error) {
    console.error("HHV form submit failed.", error);

    return {
      status: "error",
      message:
        "Data HHV gagal disimpan ke database. Periksa koneksi SQL Server dan struktur tabel.",
    };
  }

  revalidatePath("/admin/form");
  revalidatePath("/admin/data");

  return {
    status: "success",
    message: "Data HHV berhasil disimpan ke database.",
  };
}

export async function updateHhvForm(
  recordId: number,
  _prevState: HhvFormActionState,
  formData: FormData,
): Promise<HhvFormActionState> {
  await requireAdminSession();

  if (!isValidRecordId(recordId)) {
    return {
      status: "error",
      message: "ID data HHV tidak valid.",
    };
  }

  const { data, errors } = validateHhvFormData(formData);

  if (!data) {
    return {
      status: "error",
      message: "Periksa kembali input HHV sebelum diperbarui.",
      errors,
    };
  }

  try {
    const updated = await updateHhvRecord(recordId, data);

    if (!updated) {
      return {
        status: "error",
        message: "Data HHV tidak ditemukan atau sudah dihapus.",
      };
    }
  } catch (error) {
    console.error("HHV form update failed.", error);

    return {
      status: "error",
      message:
        "Data HHV gagal diperbarui ke database. Periksa koneksi SQL Server dan struktur tabel.",
    };
  }

  revalidatePath("/admin/form");
  revalidatePath("/admin/data");

  return {
    status: "success",
    message: "Data HHV berhasil diperbarui.",
  };
}
