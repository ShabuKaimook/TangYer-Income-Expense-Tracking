const text = (bytes: Uint8Array, from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));

/** Reads the first bytes, because the name and type sent with a file can be anything. */
export const imageTypeOf = (bytes: Uint8Array): string | null => {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (text(bytes, 0, 8) === "\x89PNG\r\n\x1a\n") return "image/png";
  if (text(bytes, 0, 4) === "RIFF" && text(bytes, 8, 12) === "WEBP") return "image/webp";
  // iPhone photos.
  if (text(bytes, 4, 8) === "ftyp" && ["heic", "heix", "mif1"].includes(text(bytes, 8, 12))) return "image/heic";
  return null;
};
