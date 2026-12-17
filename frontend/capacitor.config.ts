import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "id.ac.kampus.perpustakaan",
  appName: "Perpustakaan",
  webDir: "build",
  server: {
    // Backend development memakai http (bukan https): izinkan cleartext dan
    // pakai skema http agar WebView tidak memblokir sebagai mixed content.
    androidScheme: "http",
    cleartext: true,
  },
};

export default config;
