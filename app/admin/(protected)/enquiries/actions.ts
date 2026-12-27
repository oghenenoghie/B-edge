"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { updateEnquiryStatus, type EnquiryStatus } from "@/lib/data";

export async function setEnquiryStatus(id: string, formData: FormData) {
  await requireAdmin();

  const status = String(formData.get("status")) as EnquiryStatus;
  await updateEnquiryStatus(id, status);
  revalidatePath("/admin/enquiries");
}
