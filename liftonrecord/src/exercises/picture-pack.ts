/**
 * How the pictures of the exercises are packed (GYM-446), with no phone or browser code, so it is unit tested
 * (picture-pack.test.ts). scripts/make-pictures.py writes the packs: 9 characters with the length of the list, the list
 * ({id: [where, length, model code]} as JSON) and then the WebP pictures one after the other. Everything is filled up to a
 * multiple of 3 bytes, so a picture's base64 is a piece of the pack's base64 and nothing has to be converted on the phone.
 */

const HEAD = 12; // 9 bytes in base64

export type Pack = { list: Record<string, [at: number, length: number, code: string]>; pictures: string };

export function openPack(base64: string): Pack {
  const start = HEAD + (Number(atob(base64.slice(0, HEAD))) / 3) * 4;
  return { list: JSON.parse(atob(base64.slice(HEAD, start))), pictures: base64.slice(start) };
}

/** The picture as an address for expo-image, or undefined when the pack has none for this exercise. */
export function pictureIn(pack: Pack, id: string): string | undefined {
  if (!Object.hasOwn(pack.list, id)) return undefined;
  const [at, length] = pack.list[id];
  return `data:image/webp;base64,${pack.pictures.slice((at / 3) * 4, (Math.ceil((at + length) / 3)) * 4)}`;
}

/** Which pack an exercise is in: the last one that does not start after it. */
export function packFor(firsts: readonly string[], id: string): number {
  let [low, high] = [0, firsts.length - 1];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (firsts[middle] <= id) low = middle;
    else high = middle - 1;
  }
  return low;
}
