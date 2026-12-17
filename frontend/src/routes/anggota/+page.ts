import { redirect } from "@sveltejs/kit";
import { browser } from "$app/environment";
import { sudahLogin } from "$lib/auth.svelte";

// Guard rute: halaman hanya dirender bila pengguna sudah login.
export const load = () => {
  if (browser && !sudahLogin()) redirect(302, "/login");
};
