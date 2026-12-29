import { mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";

/** A private place for slip images. A cloud bucket can replace the disk by implementing this. */
export type ImageStorage = {
  put: (key: string, bytes: Uint8Array) => Promise<void>;
  /** null when it is missing. */
  get: (key: string) => Promise<Uint8Array<ArrayBuffer> | null>;
  remove: (key: string) => Promise<void>;
};

export const createDiskStorage = (folder: string): ImageStorage => ({
  put: async (key, bytes) => {
    const path = join(folder, key);
    await mkdir(dirname(path), { recursive: true });
    await Bun.write(path, bytes);
  },
  get: async (key) => {
    const file = Bun.file(join(folder, key));
    return (await file.exists()) ? file.bytes() : null;
  },
  remove: (key) => rm(join(folder, key), { force: true }),
});
