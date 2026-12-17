import { redirect } from "@sveltejs/kit";
import { browser } from "$app/environment";
import { sudahLogin } from "$lib/auth.svelte";

export const load = () => {
  if (browser && sudahLogin()) redirect(302, "/buku");
};
