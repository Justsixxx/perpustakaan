<script lang="ts">
  import "../app.css";
  import type { Snippet } from "svelte";
  import { auth, logout } from "$lib/auth.svelte";

  let { children }: { children: Snippet } = $props();
</script>

<header class="bilah">
  <div class="isi">
    <a href="/" class="merek">Perpustakaan</a>
    <nav>
      <a href="/">Beranda</a>
      {#if auth.token}
        <a href="/buku">Buku</a>
        {#if auth.user?.role === "admin"}
          <a href="/anggota">Anggota</a>
        {/if}
        <a href="/peminjaman">Peminjaman</a>
        <button class="link" onclick={logout}>Keluar ({auth.user?.nama})</button>
      {:else}
        <a href="/login">Masuk</a>
        <a href="/register">Daftar</a>
      {/if}
    </nav>
  </div>
</header>

<main>
  {@render children()}
</main>
