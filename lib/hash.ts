import SparkMD5 from "spark-md5";

export const HASH_ALGORITHMS = [
  "MD5",
  "SHA-1",
  "SHA-256",
  "SHA-384",
  "SHA-512",
  "CRC32",
] as const;

export type HashName = (typeof HASH_ALGORITHMS)[number];
export type HashResults = Record<HashName, string>;

export const HASH_BITS: Record<HashName, number> = {
  MD5: 128,
  "SHA-1": 160,
  "SHA-256": 256,
  "SHA-384": 384,
  "SHA-512": 512,
  CRC32: 32,
};

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): string {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0");
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function hashBytes(input: Uint8Array): Promise<HashResults> {
  const buffer = input.buffer.slice(
    input.byteOffset,
    input.byteOffset + input.byteLength,
  ) as ArrayBuffer;
  const algorithms = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
  const digests = await Promise.all(
    algorithms.map((algorithm) => crypto.subtle.digest(algorithm, buffer)),
  );
  const results: Partial<HashResults> = {
    MD5: SparkMD5.ArrayBuffer.hash(buffer),
    CRC32: crc32(input),
  };
  algorithms.forEach((algorithm, index) => {
    results[algorithm] = toHex(digests[index]);
  });
  return results as HashResults;
}

export function formatHashResults(results: HashResults): string {
  return HASH_ALGORITHMS.map(
    (algorithm) => `${algorithm}: ${results[algorithm]}`,
  ).join("\n");
}
