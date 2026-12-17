import { redirect } from "@sveltejs/kit";
import { browser } from "$app/environment";
import { ApiError, getBuku, type Buku } from "$lib/api";
import { sudahLogin } from "$lib/auth.svelte";

export const load = async ({ params }: { params: { id: string } }) => {
  if (browser && !sudahLogin()) redirect(302, "/login");
  let buku: Buku | null = null;
  let galat = "";
  try {
    buku = await getBuku(Number(params.id));
  } catch (error) {
    galat = error instanceof ApiError ? error.message : "Gagal memuat buku.";
  }
  return { buku, galat };
};
