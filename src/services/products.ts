import supabase from "../supabaseClient";
import type { ProductAdminRow } from "../types";

export interface CreateMenuItemInput {
  name: string;
  price: number;
  categoryId: string;
  pickedImage: { blob: Blob; dataUrl: string } | null;
  imageUrlInput: string;
}

export async function createMenuItem({
  name,
  price,
  categoryId,
  pickedImage,
  imageUrlInput,
}: CreateMenuItemInput): Promise<string | null> {
  let finalImageUrl: string | null = null;

  if (pickedImage) {
    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "item";
    const storagePath = `${slug}-${Date.now()}.webp`;

    const { error: uploadError } = await supabase.storage
      .from("menu-images")
      .upload(storagePath, pickedImage.blob, {
        contentType: "image/webp",
        upsert: true,
      });

    if (!uploadError) {
      finalImageUrl = supabase.storage
        .from("menu-images")
        .getPublicUrl(storagePath).data.publicUrl;
    } else {
      finalImageUrl = pickedImage.dataUrl;
    }
  } else if (imageUrlInput.trim()) {
    finalImageUrl = imageUrlInput.trim();
  }

  const { error } = await supabase.from("products").insert({
    name,
    price,
    category_id: categoryId,
    active: true,
    image_url: finalImageUrl,
  });

  return error ? error.message : null;
}

export async function fetchAllProductsAdmin(): Promise<{
  data: ProductAdminRow[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from("products")
    .select("id, name, price, category_id, image_url, active")
    .order("name", { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  const mapped: ProductAdminRow[] = (data ?? []).map((p) => ({
    id: p.id,
    name: String(p.name ?? "").trim(),
    price: Number(p.price) || 0,
    category_id: p.category_id,
    image_url: p.image_url,
    active: p.active !== false,
  }));

  return { data: mapped, error: null };
}

export async function updateProductActiveStatus(
  id: string,
  active: boolean
): Promise<string | null> {
  const { error } = await supabase
    .from("products")
    .update({ active })
    .eq("id", id);

  return error ? error.message : null;
}
