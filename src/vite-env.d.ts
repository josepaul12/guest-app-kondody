
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CRM_URL: string;
  readonly VITE_WO_URL: string;
  readonly VITE_PMS_URL: string;
  readonly VITE_IRD_URL: string;
  readonly VITE_LOGBOOK_URL: string;
  readonly VITE_GEM_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
