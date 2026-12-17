<script lang="ts">
  import { onMount } from "svelte";
  import {
    ApiError, createPeminjaman, deletePeminjaman, kembalikanPeminjaman, listAnggota, listBuku, listPeminjaman,
    type Anggota, type Buku, type Peminjaman,
  } from "$lib/api";
  import { auth } from "$lib/auth.svelte";

  let daftar = $state<Peminjaman[]>([]);
  let daftarAnggota = $state<Anggota[]>([]);
  let daftarBuku = $state<Buku[]>([]);
  let memuat = $state(true);
  let galatDaftar = $state("");

  let anggotaId = $state<number | "">("");
  let bukuId = $state<number | "">("");
  let sedangMengirim = $state(false);
  let sedangProses = $state<number | null>(null);
  let pesan = $state("");
  let pesanGalat = $state("");
  let galatForm = $state<string[]>([]);

  const isAdmin = $derived(auth.user?.role === "admin");
  const bukuTersedia = $derived(daftarBuku.filter((b) => b.stok > 0));
  const masihDipinjam = $derived(daftar.filter((p) => p.status === "dipinjam").length);

  async function muatDaftar() {
    memuat = true;
    galatDaftar = "";
    try {
      // Tiga sumber dimuat paralel; anggota hanya diperlukan admin.
      [daftar, daftarAnggota, daftarBuku] = await Promise.all([
        listPeminjaman(),
        isAdmin ? listAnggota() : Promise.resolve<Anggota[]>([]),
        listBuku(),
      ]);
    } catch (error) {
      galatDaftar = error instanceof ApiError ? error.message : "Gagal memuat data peminjaman.";
    } finally {
      memuat = false;
    }
  }
  onMount(muatDaftar);

  async function simpan(event: SubmitEvent) {
    event.preventDefault();
    pesan = pesanGalat = "";
    galatForm = [];
    if (bukuId === "") galatForm.push("Pilih buku yang akan dipinjam.");
    if (isAdmin && anggotaId === "") galatForm.push("Pilih anggota peminjam.");
    if (galatForm.length > 0) return;

    sedangMengirim = true;
    try {
      await createPeminjaman({
        bukuId: Number(bukuId),
        anggotaId: isAdmin ? Number(anggotaId) : auth.user?.id,
      });
      pesan = "Peminjaman berhasil dicatat.";
      bukuId = "";
      anggotaId = "";
      await muatDaftar();
    } catch (error) {
      if (error instanceof ApiError) {
        pesanGalat = error.message;
        galatForm = error.errors.map((e) => e.message);
      } else {
        pesanGalat = "Terjadi kesalahan saat menyimpan peminjaman.";
      }
    } finally {
      sedangMengirim = false;
    }
  }

  async function kembalikan(p: Peminjaman) {
    pesan = pesanGalat = "";
    sedangProses = p.id;
    try {
      await kembalikanPeminjaman(p.id);
      pesan = `"${p.buku.judul}" berhasil dikembalikan.`;
      await muatDaftar();
    } catch (error) {
      pesanGalat = error instanceof ApiError ? error.message : "Gagal mengembalikan buku.";
    } finally {
      sedangProses = null;
    }
  }

  async function hapus(p: Peminjaman) {
    if (!confirm("Hapus catatan peminjaman ini?")) return;
    pesan = pesanGalat = "";
    sedangProses = p.id;
    try {
      await deletePeminjaman(p.id);
      pesan = "Catatan peminjaman dihapus.";
      await muatDaftar();
    } catch (error) {
      pesanGalat = error instanceof ApiError ? error.message : "Gagal menghapus peminjaman.";
    } finally {
      sedangProses = null;
    }
  }
</script>

<h1>Peminjaman</h1>

{#if pesan}<p class="sukses">{pesan}</p>{/if}
{#if pesanGalat}<p class="galat">{pesanGalat}</p>{/if}
{#if galatForm.length > 0}
  <ul class="galat">
    {#each galatForm as g (g)}<li>{g}</li>{/each}
  </ul>
{/if}

<section class="kartu">
  <h2>Pinjam buku</h2>
  <form onsubmit={simpan} novalidate>
    <div class="baris-form">
      {#if isAdmin}
        <label>
          Anggota
          <select bind:value={anggotaId}>
            <option value="">Pilih anggota</option>
            {#each daftarAnggota as a (a.id)}<option value={a.id}>{a.nama}</option>{/each}
          </select>
        </label>
      {/if}
      <label>
        Buku
        <select bind:value={bukuId}>
          <option value="">Pilih buku (stok tersedia)</option>
          {#each bukuTersedia as b (b.id)}<option value={b.id}>{b.judul} (stok {b.stok})</option>{/each}
        </select>
      </label>
    </div>
    <div class="aksi">
      <button type="submit" disabled={sedangMengirim || memuat}>{sedangMengirim ? "Menyimpan..." : "Catat peminjaman"}</button>
    </div>
  </form>
</section>

{#if memuat}
  <p>Memuat data peminjaman...</p>
{:else if galatDaftar}
  <p class="galat">{galatDaftar}</p>
  <button class="sekunder" onclick={muatDaftar}>Coba lagi</button>
{:else if daftar.length === 0}
  <p class="redup">Belum ada peminjaman.</p>
{:else}
  <p class="redup">{masihDipinjam} buku masih dipinjam dari {daftar.length} catatan.</p>
  <div class="kartu tabel-gulir">
    <table>
      <thead>
        <tr>
          {#if isAdmin}<th>Anggota</th>{/if}
          <th>Buku</th><th>Dipinjam</th><th>Dikembalikan</th><th>Status</th><th>Aksi</th>
        </tr>
      </thead>
      <tbody>
        {#each daftar as p (p.id)}
          <tr>
            {#if isAdmin}<td>{p.anggota.nama}</td>{/if}
            <td>{p.buku.judul}</td>
            <td>{p.tanggalPinjam}</td>
            <td>{p.tanggalKembali ?? "-"}</td>
            <td><span class="lencana" class:pinjam={p.status === "dipinjam"} class:ok={p.status === "dikembalikan"}>{p.status}</span></td>
            <td>
              <div class="aksi">
                {#if p.status === "dipinjam"}
                  <button class="sekunder" onclick={() => kembalikan(p)} disabled={sedangProses === p.id}>
                    {sedangProses === p.id ? "Memproses..." : "Kembalikan"}
                  </button>
                {/if}
                {#if isAdmin}
                  <button class="bahaya" onclick={() => hapus(p)} disabled={sedangProses === p.id}>Hapus</button>
                {/if}
              </div>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}
