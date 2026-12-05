/** Armazenamento do conteúdo dos arquivos (KV no Cloudflare, pasta local no Mac). */
export interface FileStore {
  put(key: string, data: ArrayBuffer): Promise<void>;
  get(key: string): Promise<ArrayBuffer | null>;
  delete(key: string): Promise<void>;
}
