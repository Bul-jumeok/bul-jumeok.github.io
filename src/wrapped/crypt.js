/* 결과 파일은 공개 저장소(Firestore config)에 올라가므로 암호로 잠근다. AES-GCM + PBKDF2 */
export const ITER = 400000;
export const CHUNK = 700000;
const te = new TextEncoder(), td = new TextDecoder();
export function b64(buf) { const a = new Uint8Array(buf); let s = ""; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); }
export function unb64(s) { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
export function normPass(p) { return String(p || "").normalize("NFC").replace(/\s+/g, ""); }
async function keyOf(pass, salt, iter) {
  const base = await crypto.subtle.importKey("raw", te.encode(normPass(pass)), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
export async function seal(obj, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, await keyOf(pass, salt, ITER), te.encode(JSON.stringify(obj)));
  const s = b64(ct), parts = []; for (let i = 0; i < s.length; i += CHUNK) parts.push(s.slice(i, i + CHUNK));
  return { head: { salt: b64(salt), iv: b64(iv), iter: ITER, n: parts.length }, parts: parts };
}
/* 암호가 틀리면 null */
export async function unseal(head, parts, pass) {
  const key = await keyOf(pass, unb64(head.salt), head.iter);
  try { return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(head.iv) }, key, unb64(parts.join(""))))); }
  catch (e) { return null; }
}
export function randomPass() {
  const A = "abcdefghjkmnpqrstuvwxyz23456789", r = crypto.getRandomValues(new Uint32Array(12)); let s = "";
  for (let i = 0; i < 12; i++) s += A[r[i] % A.length]; return s;
}
