export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBytes(input: string): Uint8Array {
  let clean = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  while (clean.length % 4 !== 0) clean += "=";
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export function encodeTextToBase64(text: string): string {
  return bytesToBase64(new TextEncoder().encode(text));
}

export function decodeBase64ToText(input: string): string {
  const bytes = base64ToBytes(stripDataUri(input).base64);
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export function stripDataUri(input: string): { mime: string | null; base64: string } {
  const match = input.trim().match(/^data:([^,]*),([\s\S]*)$/i);
  if (!match) return { mime: null, base64: input.trim() };
  const metadata = match[1];
  if (!/;base64(?:;|$)/i.test(metadata)) {
    throw new Error("Only base64-encoded data URIs are supported.");
  }
  return { mime: metadata.split(";")[0] || null, base64: match[2] };
}

export function sniffMime(bytes: Uint8Array): string {
  const startsWith = (...signature: number[]) =>
    signature.every((byte, index) => bytes[index] === byte);

  if (startsWith(0x89, 0x50, 0x4e, 0x47)) return "image/png";
  if (startsWith(0xff, 0xd8, 0xff)) return "image/jpeg";
  if (startsWith(0x47, 0x49, 0x46, 0x38)) return "image/gif";
  if (
    startsWith(0x52, 0x49, 0x46, 0x46) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  if (startsWith(0x25, 0x50, 0x44, 0x46)) return "application/pdf";
  if (startsWith(0x50, 0x4b, 0x03, 0x04)) return "application/zip";
  if (startsWith(0x49, 0x44, 0x33)) return "audio/mpeg";
  if (startsWith(0x00, 0x00, 0x00) && bytes[4] === 0x66 && bytes[5] === 0x74) {
    return "video/mp4";
  }
  return "application/octet-stream";
}

const extensions: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "application/pdf": "pdf",
  "application/zip": "zip",
  "application/json": "json",
  "audio/mpeg": "mp3",
  "video/mp4": "mp4",
  "text/plain": "txt",
  "text/html": "html",
  "text/css": "css",
  "text/csv": "csv",
};

export function extensionForMime(mime: string): string {
  return extensions[mime] ?? "bin";
}
