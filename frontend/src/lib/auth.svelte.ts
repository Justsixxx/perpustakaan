import { browser } from "$app/environment";
import { goto } from "$app/navigation";
import * as api from "./api";

const TOKEN_KEY = "token";
const USER_KEY = "user";

function bacaPengguna(): api.Anggota | null {
  if (!browser) return null;
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) ?? "null") as api.Anggota | null;
  } catch {
    return null;
  }
}

// State global (runes di luar komponen berkat ekstensi .svelte.ts)
export const auth = $state({
  token: browser ? localStorage.getItem(TOKEN_KEY) : null,
  user: bacaPengguna(),
});

export function sudahLogin(): boolean {
  return Boolean(auth.token);
}

export async function login(email: string, password: string): Promise<void> {
  const data = await api.login({ email, password });
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.anggota));
  auth.token = data.token;
  auth.user = data.anggota;
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  auth.token = null;
  auth.user = null;
  goto("/login");
}
