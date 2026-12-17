<script lang="ts">
  import { goto } from "$app/navigation";
  import { ApiError, createPeminjaman } from "$lib/api";
  import { auth } from "$lib/auth.svelte";

  let { data } = $props();

  let sedangMengirim = $state(false);
  let pesan = $state("");
  let pesanGalat = $state("");

  async function pinjam() {
    if (!data.buku) return;
    pesan = pesanGalat = "";
    sedangMengirim = true;
    try {
      await createPeminjaman({ bukuId: data.buku.id, anggotaId: auth.user?.id });
      pesan = "Peminjaman berhasil dicatat.";
      data.buku.stok -= 1;
    } catch (error) {
      pesanGalat = error instanceof ApiError ? error.message : "Gagal meminjam buku.";
    } finally {
      sedangMengirim = false;
    }
  }
</script>

<p><a href="/buku">&larr; Kembali ke katalog</a></p>

{#if data.galat}
  <p class="galat">{data.galat}</p>
{:else if data.buku}
  <article class="kartu" style="display: flex; gap: 1.25rem; flex-wrap: wrap">
    {#if data.buku.sampul}
      <img class="pratinjau" src={data.buku.sampul} alt={`Sampul ${data.buku.judul}`} />
    {/if}
    <div>
      <h1>{data.buku.judul}</h1>
      <p class="redup">{data.buku.penulis} | ISBN {data.buku.isbn}</p>
      <p><span class="lencana" class:habis={data.buku.stok === 0} class:ok={data.buku.stok > 0}>Stok {data.buku.stok}</span></p>
      {#if pesan}<p class="sukses">{pesan}</p>{/if}
      {#if pesanGalat}<p class="galat">{pesanGalat}</p>{/if}
      <div class="aksi">
        <button onclick={pinjam} disabled={sedangMengirim || data.buku.stok === 0}>
          {sedangMengirim ? "Memproses..." : data.buku.stok === 0 ? "Stok habis" : "Pinjam buku ini"}
        </button>
        <button class="sekunder" onclick={() => goto("/peminjaman")}>Lihat peminjaman</button>
      </div>
    </div>
  </article>
{/if}
