"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { updateContactMessageStatus, type ContactMessageStatus } from "@/lib/data";

export async function setContactMessageStatus(id: string, formData: FormData) {
  await requireAdmin();

  const status = String(formData.get("status")) as ContactMessageStatus;
  await updateContactMessageStatus(id, status);
  revalidatePath("/admin/contact");
}
