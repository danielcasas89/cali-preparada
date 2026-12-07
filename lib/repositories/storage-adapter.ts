/**
 * Adaptador de almacenamiento.
 *
 * Toda la persistencia pasa por esta interfaz asíncrona. Para migrar a Supabase o
 * PostgreSQL basta con implementar otro adaptador (o reemplazar los repositorios)
 * sin tocar los componentes ni los servicios.
 */
export interface StorageAdapter {
  read<T>(key: string): Promise<T | null>;
  write<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  keys(prefix: string): Promise<string[]>;
}

const isBrowser = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export class StorageQuotaError extends Error {
  constructor() {
    super("El almacenamiento local del navegador está lleno. Use imágenes más livianas o restaure los datos de demostración.");
  }
}

export const localStorageAdapter: StorageAdapter = {
  async read<T>(key: string) {
    if (!isBrowser()) return null;
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  async write<T>(key: string, value: T) {
    if (!isBrowser()) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      if (e instanceof DOMException && e.name === "QuotaExceededError") throw new StorageQuotaError();
      throw e;
    }
  },
  async remove(key: string) {
    if (!isBrowser()) return;
    window.localStorage.removeItem(key);
  },
  async keys(prefix: string) {
    if (!isBrowser()) return [];
    return Object.keys(window.localStorage).filter((k) => k.startsWith(prefix));
  },
};

/** Adaptador activo. Cambiar aquí para usar otra persistencia. */
export const storage: StorageAdapter = localStorageAdapter;
