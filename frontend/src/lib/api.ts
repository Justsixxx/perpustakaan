import { browser } from "$app/environment";
import { PUBLIC_API_URL } from "$env/static/public";

export class ApiError extends Error {
  status: number;
  errors: { field: string; message: string }[];

  constructor(message: string, status: number, errors: { field: string; message: string }[] = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

interface Envelope<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: { field: string; message: string }[];
}

export type Peran = "admin" | "anggota";

export interface Buku {
  id: number;
  judul: string;
  penulis: string;
  isbn: string;
  stok: number;
  sampul: string | null;
}
export interface Anggota {
  id: number;
  nama: string;
  email: string;
  role: Peran;
}
export interface Peminjaman {
  id: number;
  anggota: Anggota;
  buku: Buku;
  tanggalPinjam: string;
  tanggalKembali: string | null;
  status: "dipinjam" | "dikembalikan";
}

// Pembungkus fetch: base URL, header JSON, lampiran token, dan galat terstruktur.
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = browser ? localStorage.getItem("token") : null;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  let response: Response;
  try {
    response = await fetch(`${PUBLIC_API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError("Server tidak dapat dihubungi. Pastikan API berjalan.", 0);
  }

  let isi: Envelope<T> | null = null;
  try {
    isi = (await response.json()) as Envelope<T>;
  } catch {
    isi = null;
  }

  // Token kedaluwarsa: bersihkan sesi lalu kembali ke halaman login.
  if (response.status === 401 && token && !path.startsWith("/auth/")) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }

  if (!response.ok || !isi || isi.success === false) {
    throw new ApiError(isi?.message ?? `Permintaan gagal status ${response.status}`, response.status, isi?.errors ?? []);
  }
  return isi.data as T;
}

const kirim = (method: string, body?: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
});

// Autentikasi
export const login = (input: { email: string; password: string }) =>
  request<{ token: string; anggota: Anggota }>("/auth/login", kirim("POST", input));
export const register = (input: { nama: string; email: string; password: string }) =>
  request<Anggota>("/auth/register", kirim("POST", input));

// Buku
export const listBuku = (q = "") => request<Buku[]>(`/buku${q ? `?q=${encodeURIComponent(q)}` : ""}`);
export const getBuku = (id: number) => request<Buku>(`/buku/${id}`);
export const createBuku = (input: Omit<Buku, "id">) => request<Buku>("/buku", kirim("POST", input));
export const updateBuku = (id: number, input: Partial<Buku>) => request<Buku>(`/buku/${id}`, kirim("PUT", input));
export const deleteBuku = async (id: number): Promise<void> => {
  await request(`/buku/${id}`, kirim("DELETE"));
};

// Anggota
export type AnggotaInput = { nama: string; email: string; password?: string; role: Peran };
export const listAnggota = () => request<Anggota[]>("/anggota");
export const createAnggota = (input: AnggotaInput) => request<Anggota>("/anggota", kirim("POST", input));
export const updateAnggota = (id: number, input: Partial<AnggotaInput>) =>
  request<Anggota>(`/anggota/${id}`, kirim("PUT", input));
export const deleteAnggota = async (id: number): Promise<void> => {
  await request(`/anggota/${id}`, kirim("DELETE"));
};

// Peminjaman
export const listPeminjaman = () => request<Peminjaman[]>("/peminjaman");
export const createPeminjaman = (input: { bukuId: number; anggotaId?: number }) =>
  request<Peminjaman>("/peminjaman", kirim("POST", input));
export const kembalikanPeminjaman = (id: number) => request<Peminjaman>(`/peminjaman/${id}`, kirim("PUT", {}));
export const deletePeminjaman = async (id: number): Promise<void> => {
  await request(`/peminjaman/${id}`, kirim("DELETE"));
};
