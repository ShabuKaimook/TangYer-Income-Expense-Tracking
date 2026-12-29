import { isUniqueError } from "@/db/errors";
import { AppError, notFound } from "@/lib/errors";
import type { ImageStorage } from "@/lib/image-storage";
import { imageTypeOf } from "@/lib/image-type";
import type { SlipsRepository } from "@/modules/slips/slips.repository";

const duplicate = () => new AppError("conflict", "This image was already uploaded");

/** Keeps the image file and its record together. Slips and transactions both use it. */
export const createSlipImages = (slips: SlipsRepository, storage: ImageStorage) => {
  /** Saved as waiting for review. It is done once a transaction uses it. */
  const add = async (userId: string, image: Blob) => {
    const bytes = await image.bytes();
    const imageType = imageTypeOf(bytes);
    if (!imageType) throw new AppError("invalid", "The file must be a JPEG, PNG, WebP or HEIC image");
    const imageHash = new Bun.CryptoHasher("sha256").update(bytes).digest("hex");
    if (await slips.hasImage(userId, imageHash)) throw duplicate();

    const id = crypto.randomUUID();
    const imageKey = `${userId}/${id}`;
    await storage.put(imageKey, bytes);
    try {
      await slips.create(userId, { id, imageKey, imageType, imageHash, status: "needs_review" });
    } catch (error) {
      await storage.remove(imageKey);
      // The same image was sent twice at the same moment.
      throw isUniqueError(error) ? duplicate() : error;
    }
    return id;
  };

  const read = async (userId: string, id: string) => {
    const slip = await slips.find(userId, id);
    const bytes = slip && (await storage.get(slip.imageKey));
    if (!bytes) throw notFound("Image");
    return { bytes, type: slip.imageType };
  };

  const remove = async (userId: string, id: string) => {
    const slip = await slips.remove(userId, id);
    if (slip) await storage.remove(slip.imageKey);
  };

  return { add, read, remove };
};

export type SlipImages = ReturnType<typeof createSlipImages>;
