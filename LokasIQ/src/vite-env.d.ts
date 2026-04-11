/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  // Tambah variabel .env lain di sini jika diperlukan
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
