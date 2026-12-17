<script lang="ts">
  import { goto } from "$app/navigation";
  import { ApiError, register } from "$lib/api";

  let nama = $state("");
  let email = $state("");
  let password = $state("");
  let sedangMengirim = $state(false);
  let pesanGalat = $state("");
  let galatForm = $state<string[]>([]);

  function validasi(): string[] {
    const galat: string[] = [];
    if (nama.trim().length === 0) galat.push("Nama wajib diisi.");
    if (!/^\S+@\S+\.\S+$/.test(email)) galat.push("Email tidak valid.");
    if (password.length < 6) galat.push("Password minimal 6 karakter.");
    return galat;
  }

  async function daftar(event: SubmitEvent) {
    event.preventDefault();
    pesanGalat = "";
    galatForm = validasi();
    if (galatForm.length > 0) return;

    sedangMengirim = true;
    try {
      await register({ nama: nama.trim(), email, password });
      await goto("/login");
    } catch (error) {
      if (error instanceof ApiError) {
        pesanGalat = error.message;
        galatForm = error.errors.map((e) => e.message);
      } else {
        pesanGalat = "Terjadi kesalahan saat mendaftar.";
      }
    } finally {
      sedangMengirim = false;
    }
  }
</script>

<div class="kartu" style="max-width: 26rem">
  <h1>Daftar anggota</h1>
  {#if pesanGalat}<p class="galat">{pesanGalat}</p>{/if}
  {#if galatForm.length > 0}
    <ul class="galat">
      {#each galatForm as g (g)}<li>{g}</li>{/each}
    </ul>
  {/if}
  <form onsubmit={daftar} novalidate>
    <label>Nama lengkap <input type="text" bind:value={nama} autocomplete="name" /></label>
    <label>Email <input type="email" bind:value={email} autocomplete="username" /></label>
    <label>Password <input type="password" bind:value={password} autocomplete="new-password" /></label>
    <button type="submit" disabled={sedangMengirim}>{sedangMengirim ? "Mendaftarkan..." : "Daftar"}</button>
  </form>
  <p class="redup">Sudah punya akun? <a href="/login">Masuk</a>.</p>
</div>
