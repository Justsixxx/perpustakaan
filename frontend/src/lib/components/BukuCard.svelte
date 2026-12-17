<script lang="ts">
  import type { Buku } from "$lib/api";

  // Props: data dikirim dari halaman induk, aksi dikembalikan lewat callback.
  interface Props {
    buku: Buku;
    isAdmin?: boolean;
    sedangMenghapus?: boolean;
    onubah?: (buku: Buku) => void;
    onhapus?: (buku: Buku) => void;
  }

  let { buku, isAdmin = false, sedangMenghapus = false, onubah, onhapus }: Props = $props();

  const tersedia = $derived(buku.stok > 0);
</script>

<article class="buku kartu-buku" class:kosong={!tersedia}>
  {#if buku.sampul}
    <img class="sampul" src={buku.sampul} alt={`Sampul ${buku.judul}`} />
  {:else}
    <div class="sampul">Tanpa sampul</div>
  {/if}
  <div>
    <h3><a href={`/buku/${buku.id}`}>{buku.judul}</a></h3>
    <p class="redup">{buku.penulis}<br />ISBN {buku.isbn}</p>
    <p><span class="lencana" class:habis={!tersedia} class:ok={tersedia}>Stok {buku.stok}</span></p>
    {#if isAdmin}
      <div class="aksi">
        <button class="sekunder" onclick={() => onubah?.(buku)} disabled={sedangMenghapus}>Ubah</button>
        <button class="bahaya" onclick={() => onhapus?.(buku)} disabled={sedangMenghapus}>
          {sedangMenghapus ? "Menghapus..." : "Hapus"}
        </button>
      </div>
    {/if}
  </div>
</article>

<style>
  /* Style lokal komponen (scoped): hanya berlaku untuk kartu ini. */
  .kartu-buku {
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease;
  }
  .kartu-buku:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgb(0 0 0 / 0.12);
  }
  .kartu-buku.kosong {
    opacity: 0.8;
  }
</style>
