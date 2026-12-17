<script lang="ts">
  import { goto } from "$app/navigation";
  import { ApiError } from "$lib/api";
  import { login } from "$lib/auth.svelte";

  let email = $state("");
  let password = $state("");
  let sedangMengirim = $state(false);
  let pesanGalat = $state("");
  let galatForm = $state<string[]>([]);

  function validasi(): string[] {
    const galat: string[] = [];
    if (!/^\S+@\S+\.\S+$/.test(email)) galat.push("Email tidak valid.");
    if (password.length === 0) galat.push("Password wajib diisi.");
    return galat;
  }

  async function masuk(event: SubmitEvent) {
    event.preventDefault();
    pesanGalat = "";
    galatForm = validasi();
    if (galatForm.length > 0) return;

    sedangMengirim = true;
    try {
      await login(email, password);
      await goto("/buku");
    } catch (error) {
      if (error instanceof ApiError) {
        pesanGalat = error.message;
        galatForm = error.errors.map((e) => e.message);
      } else {
        pesanGalat = "Terjadi kesalahan saat masuk.";
      }
    } finally {
      sedangMengirim = false;
    }
  }
</script>

<div class="kartu" style="max-width: 26rem">
  <h1>Masuk</h1>
  {#if pesanGalat}<p class="galat">{pesanGalat}</p>{/if}
  {#if galatForm.length > 0}
    <ul class="galat">
      {#each galatForm as g (g)}<li>{g}</li>{/each}
    </ul>
  {/if}
  <form onsubmit={masuk} novalidate>
    <label>Email <input type="email" bind:value={email} autocomplete="username" /></label>
    <label>Password <input type="password" bind:value={password} autocomplete="current-password" /></label>
    <button type="submit" disabled={sedangMengirim}>{sedangMengirim ? "Memeriksa..." : "Masuk"}</button>
  </form>
  <p class="redup">Belum punya akun? <a href="/register">Daftar sebagai anggota</a>.</p>
</div>
