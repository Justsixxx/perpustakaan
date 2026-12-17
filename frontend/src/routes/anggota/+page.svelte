<script lang="ts">
  import { onMount } from "svelte";
  import {
    ApiError, createAnggota, deleteAnggota, listAnggota, updateAnggota, type Anggota, type Peran,
  } from "$lib/api";
  import { auth } from "$lib/auth.svelte";

  let daftar = $state<Anggota[]>([]);
  let memuat = $state(true);
  let galatDaftar = $state("");

  let nama = $state("");
  let email = $state("");
  let password = $state("");
  let role = $state<Peran>("anggota");
  let idEdit = $state<number | null>(null);

  let sedangMengirim = $state(false);
  let sedangMenghapus = $state<number | null>(null);
  let pesan = $state("");
  let pesanGalat = $state("");
  let galatForm = $state<string[]>([]);

  const sedangEdit = $derived(idEdit !== null);
  const isAdmin = $derived(auth.user?.role === "admin");

  async function muatDaftar() {
    if (!isAdmin) {
      memuat = false;
      return;
    }
    memuat = true;
    galatDaftar = "";
    try {
      daftar = await listAnggota();
    } catch (error) {
      galatDaftar = error instanceof ApiError ? error.message : "Gagal memuat daftar anggota.";
    } finally {
      memuat = false;
    }
  }
  onMount(muatDaftar);

  function validasi(): string[] {
    const galat: string[] = [];
    if (!nama.trim()) galat.push("Nama wajib diisi.");
    if (!/^\S+@\S+\.\S+$/.test(email)) galat.push("Email tidak valid.");
    if (!sedangEdit && password.length < 6) galat.push("Password minimal 6 karakter.");
    if (sedangEdit && password && password.length < 6) galat.push("Password baru minimal 6 karakter.");
    return galat;
  }

  function batalEdit() {
    idEdit = null;
    nama = email = password = "";
    role = "anggota";
  }

  function mulaiEdit(a: Anggota) {
    idEdit = a.id;
    nama = a.nama;
    email = a.email;
    password = "";
    role = a.role;
    pesan = pesanGalat = "";
    galatForm = [];
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function simpan(event: SubmitEvent) {
    event.preventDefault();
    pesan = pesanGalat = "";
    galatForm = validasi();
    if (galatForm.length > 0) return;

    sedangMengirim = true;
    try {
      if (sedangEdit && idEdit !== null) {
        await updateAnggota(idEdit, { nama: nama.trim(), email, role, ...(password ? { password } : {}) });
        pesan = "Anggota berhasil diubah.";
      } else {
        await createAnggota({ nama: nama.trim(), email, password, role });
        pesan = "Anggota berhasil ditambahkan.";
      }
      batalEdit();
      await muatDaftar();
    } catch (error) {
      if (error instanceof ApiError) {
        pesanGalat = error.message;
        galatForm = error.errors.map((e) => e.message);
      } else {
        pesanGalat = "Terjadi kesalahan saat menyimpan anggota.";
      }
    } finally {
      sedangMengirim = false;
    }
  }

  async function hapus(a: Anggota) {
    if (!confirm(`Hapus anggota "${a.nama}" beserta riwayat peminjamannya?`)) return;
    pesan = pesanGalat = "";
    galatForm = [];
    sedangMenghapus = a.id;
    try {
      await deleteAnggota(a.id);
      pesan = "Anggota berhasil dihapus.";
      await muatDaftar();
    } catch (error) {
      pesanGalat = error instanceof ApiError ? error.message : "Gagal menghapus anggota.";
    } finally {
      sedangMenghapus = null;
    }
  }
</script>

<h1>Data anggota</h1>

{#if !isAdmin}
  <p class="galat">Halaman ini hanya untuk admin.</p>
{:else}
  {#if pesan}<p class="sukses">{pesan}</p>{/if}
  {#if pesanGalat}<p class="galat">{pesanGalat}</p>{/if}
  {#if galatForm.length > 0}
    <ul class="galat">
      {#each galatForm as g (g)}<li>{g}</li>{/each}
    </ul>
  {/if}

  <section class="kartu">
    <h2>{sedangEdit ? "Ubah anggota" : "Tambah anggota"}</h2>
    <form onsubmit={simpan} novalidate>
      <div class="baris-form">
        <label>Nama <input type="text" bind:value={nama} required /></label>
        <label>Email <input type="email" bind:value={email} required /></label>
        <label>
          {sedangEdit ? "Password baru (opsional)" : "Password"}
          <input type="password" bind:value={password} autocomplete="new-password" />
        </label>
        <label>
          Peran
          <select bind:value={role}>
            <option value="anggota">Anggota</option>
            <option value="admin">Admin</option>
          </select>
        </label>
      </div>
      <div class="aksi">
        <button type="submit" disabled={sedangMengirim}>
          {sedangMengirim ? "Menyimpan..." : sedangEdit ? "Simpan perubahan" : "Tambah anggota"}
        </button>
        {#if sedangEdit}
          <button type="button" class="sekunder" onclick={batalEdit} disabled={sedangMengirim}>Batal</button>
        {/if}
      </div>
    </form>
  </section>

  {#if memuat}
    <p>Memuat daftar anggota...</p>
  {:else if galatDaftar}
    <p class="galat">{galatDaftar}</p>
    <button class="sekunder" onclick={muatDaftar}>Coba lagi</button>
  {:else}
    <div class="kartu tabel-gulir">
      <table>
        <thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Aksi</th></tr></thead>
        <tbody>
          {#each daftar as a (a.id)}
            <tr>
              <td>{a.nama}</td>
              <td>{a.email}</td>
              <td><span class="lencana">{a.role}</span></td>
              <td>
                <div class="aksi">
                  <button class="sekunder" onclick={() => mulaiEdit(a)} disabled={sedangMenghapus === a.id}>Ubah</button>
                  <button class="bahaya" onclick={() => hapus(a)} disabled={sedangMenghapus === a.id || a.id === auth.user?.id}>
                    {sedangMenghapus === a.id ? "Menghapus..." : "Hapus"}
                  </button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
{/if}
