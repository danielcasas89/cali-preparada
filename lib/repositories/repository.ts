import type { Entity } from "@/types";
import { storage, type StorageAdapter } from "./storage-adapter";
import { COLLECTIONS, DOCUMENTS, type CollectionKey, type DocumentKey } from "./keys";

/* ---------- Bus de cambios para refrescar la interfaz ---------- */

type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();

export function subscribe(key: string, fn: Listener) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key)!.add(fn);
  return () => listeners.get(key)?.delete(fn);
}

export function notify(key: string) {
  listeners.get(key)?.forEach((fn) => fn());
}

export function notifyAll() {
  listeners.forEach((set) => set.forEach((fn) => fn()));
}

/* ---------- Repositorio de colecciones ---------- */

export interface Repository<T extends Entity> {
  list(): Promise<T[]>;
  getById(id: string): Promise<T | undefined>;
  create(item: T): Promise<T>;
  update(id: string, patch: Partial<T>): Promise<T>;
  upsert(item: T): Promise<T>;
  remove(id: string): Promise<void>;
  replaceAll(items: T[]): Promise<void>;
}

export function createRepository<T extends Entity>(key: CollectionKey, adapter: StorageAdapter = storage): Repository<T> {
  const storageKey = COLLECTIONS[key];
  const read = async () => (await adapter.read<T[]>(storageKey)) ?? [];
  const write = async (items: T[]) => {
    await adapter.write(storageKey, items);
    notify(key);
  };

  return {
    list: read,
    async getById(id) {
      return (await read()).find((i) => i.id === id);
    },
    async create(item) {
      const items = await read();
      await write([item, ...items]);
      return item;
    },
    async update(id, patch) {
      const items = await read();
      const idx = items.findIndex((i) => i.id === id);
      if (idx < 0) throw new Error("El registro no existe o fue eliminado.");
      const updated = { ...items[idx], ...patch, id } as T;
      items[idx] = updated;
      await write(items);
      return updated;
    },
    async upsert(item) {
      const items = await read();
      const idx = items.findIndex((i) => i.id === item.id);
      if (idx < 0) items.unshift(item);
      else items[idx] = item;
      await write(items);
      return item;
    },
    async remove(id) {
      const items = await read();
      await write(items.filter((i) => i.id !== id));
    },
    replaceAll: write,
  };
}

/* ---------- Repositorio de documentos únicos ---------- */

export interface DocumentRepository<T> {
  get(): Promise<T | null>;
  set(value: T): Promise<void>;
}

export function createDocument<T>(key: DocumentKey, adapter: StorageAdapter = storage): DocumentRepository<T> {
  const storageKey = DOCUMENTS[key];
  return {
    get: () => adapter.read<T>(storageKey),
    async set(value) {
      await adapter.write(storageKey, value);
      notify(key);
    },
  };
}
