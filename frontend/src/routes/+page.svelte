<script lang="ts">
  import { goto } from "$app/navigation";
  import { auth } from "$lib/auth.svelte";

  function mulai(): void {
    goto(auth.token ? "/buku" : "/login");
  }
</script>

<section class="hero">
  <h1>Pinjam buku, kembalikan, dan pantau stoknya dari satu tempat.</h1>
  <p class="redup">
    Katalog perpustakaan dengan data anggota dan riwayat peminjaman. Admin mengelola koleksi; anggota
    meminjam dan mengembalikan buku sendiri.
  </p>
  <div class="aksi">
    <button onclick={mulai}>{auth.token ? "Buka katalog buku" : "Masuk untuk mulai"}</button>
    {#if !auth.token}
      <button class="sekunder" onclick={() => goto("/register")}>Buat akun anggota</button>
    {/if}
  </div>
</section>
