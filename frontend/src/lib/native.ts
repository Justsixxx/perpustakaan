// Fitur native: kamera (Capacitor Camera). Di browser memakai pemilih berkas sebagai cadangan.
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { Capacitor } from "@capacitor/core";

export const platformNative = (): boolean => Capacitor.isNativePlatform();

function perkecil(dataUrl: string, lebarMaks = 480, kualitas = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const gambar = new Image();
    gambar.onload = () => {
      const skala = Math.min(1, lebarMaks / gambar.width);
      const kanvas = document.createElement("canvas");
      kanvas.width = Math.round(gambar.width * skala);
      kanvas.height = Math.round(gambar.height * skala);
      kanvas.getContext("2d")?.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
      resolve(kanvas.toDataURL("image/jpeg", kualitas));
    };
    gambar.onerror = () => reject(new Error("Gambar tidak dapat dibaca"));
    gambar.src = dataUrl;
  });
}

function pilihBerkas(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const berkas = input.files?.[0];
      if (!berkas) return resolve(null);
      const pembaca = new FileReader();
      pembaca.onload = () => perkecil(String(pembaca.result)).then(resolve, () => resolve(null));
      pembaca.onerror = () => resolve(null);
      pembaca.readAsDataURL(berkas);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

/** Mengambil foto sampul. Mengembalikan data URL JPEG kecil, atau null bila dibatalkan. */
export async function ambilFoto(): Promise<string | null> {
  if (platformNative()) {
    try {
      const foto = await Camera.getPhoto({
        quality: 60,
        width: 480,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt, // pilih kamera atau galeri
        promptLabelHeader: "Sampul buku",
        promptLabelPhoto: "Dari galeri",
        promptLabelPicture: "Ambil foto",
      });
      return foto.dataUrl ?? null;
    } catch {
      return null; // pengguna membatalkan atau izin kamera ditolak
    }
  }
  return pilihBerkas();
}
