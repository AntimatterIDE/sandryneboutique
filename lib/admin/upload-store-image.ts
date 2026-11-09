"use client";

import { toast } from "sonner";
import { createProductImageUpload } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";

function looksLikeImage(file: File): boolean {
  if (file.type.startsWith("image/")) return true;
  return /\.(avif|gif|jpe?g|png|webp)$/i.test(file.name);
}

/** Upload one image straight to storage and return its public URL. */
export async function uploadStoreImage(file: File): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    toast.error("Supabase Storage is not configured — paste an image URL instead.");
    return null;
  }
  if (!looksLikeImage(file)) {
    toast.error(`${file.name} is not an image.`);
    return null;
  }
  if (file.type === "image/heic" || file.type === "image/heif") {
    toast.error("Export iPhone photos as JPG or PNG first.");
    return null;
  }
  if (file.size > 10 * 1024 * 1024) {
    toast.error("Images must be smaller than 10MB.");
    return null;
  }

  const ticket = await createProductImageUpload(file.type, file.size, file.name);
  if (!ticket.ok) {
    toast.error(ticket.message);
    return null;
  }

  const ext = ticket.path.split(".").pop() ?? "jpeg";
  const contentType =
    file.type && file.type !== "application/octet-stream"
      ? file.type
      : `image/${ext === "jpg" ? "jpeg" : ext}`;

  const supabase = createClient();
  const { error } = await supabase.storage
    .from("product-images")
    .uploadToSignedUrl(ticket.path, ticket.token, file, {
      cacheControl: "31536000",
      contentType,
    });

  if (error) {
    console.error("Image upload failed:", error);
    toast.error(error.message);
    return null;
  }

  return ticket.publicUrl;
}
