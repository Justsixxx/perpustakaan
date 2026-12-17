<script lang="ts">
  import { onMount } from "svelte";
  import { ApiError, createBuku, deleteBuku, listBuku, updateBuku, type Buku } from "$lib/api";
  import { auth } from "$lib/auth.svelte";
  import BukuCard from "$lib/components/BukuCard.svelte";
  import { ambilFoto, platformNative } from "$lib/native";

  let daftar = $state<Buku[]>([]);
  let memuat = $state(true);
  let galatDaftar = $state("");
  let cari = $state("");

  let judul = $state("");
  let penulis = $state("");
  let isbn = $state("");
  let stok = $state(0);
  let sampul = $state<string | null>(null);
  let idEdit = $state<number | null>(null);

  let sedangMengirim = $state(false);
  let sedangMenghapus = $state<number | null>(null);
  let pesan = $state("");
  let pesanGalat = $state("");
  let galatForm = $state<string[]>([]);

  const sedangEdit = $derived(idEdit !== null);
  const isAdmin = $derived(auth.user?.role === "admin");
  const tersaring = $derived(
    daftar.filter((b) => {
      const kata = cari.trim().toLowerCase();
      return !kata || `${b.judul} ${b.penulis} ${b.isbn}`.toLowerCase().includes(kata);
    }),
  );

  async function muatDaftar() {
    memuat = true;
    galatDaftar = "";
    try {
      daftar = await listBuku();
    } catch (error) {
      galatDaftar = error instanceof ApiError ? error.message : "Gagal memuat daftar buku.";
    } finally {
      memuat = false;
    }
  }
  onMount(muatDaftar);

  function validasi(): string[] {
    const galat: string[] = [];
    if (!judul.trim()) galat.push("Judul wajib diisi.");
    if (!penulis.trim()) galat.push("Penulis wajib diisi.");
    if (isbn.trim().length < 5) galat.push("ISBN minimal 5 karakter.");
    if (!Number.isInteger(Number(stok)) || Number(stok) < 0) galat.push("Stok harus bilangan bulat 0 atau lebih.");
    return galat;
  }

  function batalEdit() {
    idEdit = null;
    judul = penulis = isbn = "";
    stok = 0;
    sampul = null;
  }

  function mulaiEdit(b: Buku) {
    idEdit = b.id;
    judul = b.judul;
    penulis = b.penulis;
    isbn = b.isbn;
    stok = b.stok;
    sampul = b.sampul;
    pesan = pesanGalat = "";
    galatForm = [];
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function pilihSampul() {
    const foto = await ambilFoto();
    if (foto) sampul = foto;
  }

  async function simpan(event: SubmitEvent) {
    event.preventDefault();
    pesan = pesanGalat = "";
    galatForm = validasi();
    if (galatForm.length > 0) return;

    sedangMengirim = true;
    try {
      const input = { judul: judul.trim(), penulis: penulis.trim(), isbn: isbn.trim(), stok: Number(stok), sampul };
      if (sedangEdit && idEdit !== null) {
        await updateBuku(idEdit, input);
        pesan = "Buku berhasil diubah.";
      } else {
        await createBuku(input);
        pesan = "Buku berhasil ditambahkan.";
      }
      batalEdit();
      await muatDaftar();
    } catch (error) {
      if (error instanceof ApiError) {
        pesanGalat = error.message;
        galatForm = error.errors.map((e) => e.message);
      } else {
        pesanGalat = "Terjadi kesalahan saat menyimpan buku.";
      }
    } finally {
      sedangMengirim = false;
    }
  }

  async function hapus(b: Buku) {
    if (!confirm(`Hapus buku "${b.judul}"?`)) return;
    pesan = pesanGalat = "";
    galatForm = [];
    sedangMenghapus = b.id;
    try {
      await deleteBuku(b.id);
      pesan = "Buku berhasil dihapus.";
      await muatDaftar();
    } catch (error) {
      pesanGalat = error instanceof ApiError ? error.message : "Gagal menghapus buku.";
    } finally {
      sedangMenghapus = null;
    }
  }
</script>

<h1>Katalog buku</h1>

{#if pesan}<p class="sukses">{pesan}</p>{/if}
{#if pesanGalat}<p class="galat">{pesanGalat}</p>{/if}
{#if galatForm.length > 0}
  <ul class="galat">
    {#each galatForm as g (g)}<li>{g}</li>{/each}
  </ul>
{/if}

{#if isAdmin}
  <section class="kartu">
    <h2>{sedangEdit ? "Ubah buku" : "Tambah buku"}</h2>
    <form onsubmit={simpan} novalidate>
      <div class="baris-form">
        <label>Judul <input type="text" bind:value={judul} required /></label>
        <label>Penulis <input type="text" bind:value={penulis} required /></label>
        <label>ISBN <input type="text" bind:value={isbn} required /></label>
        <label>Stok <input type="number" bind:value={stok} min="0" required /></label>
      </div>
      <div class="aksi" style="align-items: center">
        {#if sampul}<img class="pratinjau" src={sampul} alt="Pratinjau sampul" />{/if}
        <button type="button" class="sekunder" onclick={pilihSampul} disabled={sedangMengirim}>
          {platformNative() ? "Ambil foto sampul" : "Pilih gambar sampul"}
        </button>
        {#if sampul}
          <button type="button" class="bahaya" onclick={() => (sampul = null)} disabled={sedangMengirim}>Hapus gambar</button>
        {/if}
      </div>
      <div class="aksi">
        <button type="submit" disabled={sedangMengirim}>
          {sedangMengirim ? "Menyimpan..." : sedangEdit ? "Simpan perubahan" : "Tambah buku"}
        </button>
        {#if sedangEdit}
          <button type="button" class="sekunder" onclick={batalEdit} disabled={sedangMengirim}>Batal</button>
        {/if}
      </div>
    </form>
  </section>
{/if}

<section class="kartu">
  <label>Cari buku <input type="search" bind:value={cari} placeholder="Judul, penulis, atau ISBN" /></label>
</section>

{#if memuat}
  <p>Memuat daftar buku...</p>
{:else if galatDaftar}
  <p class="galat">{galatDaftar}</p>
  <button class="sekunder" onclick={muatDaftar}>Coba lagi</button>
{:else if tersaring.length === 0}
  <p class="redup">{daftar.length === 0 ? "Belum ada buku di katalog." : "Tidak ada buku yang cocok dengan pencarian."}</p>
{:else}
  <div class="rak">
    {#each tersaring as b (b.id)}
      <BukuCard
        buku={b}
        {isAdmin}
        sedangMenghapus={sedangMenghapus === b.id}
        onubah={mulaiEdit}
        onhapus={hapus}
      />
    {/each}
  </div>
{/if}
