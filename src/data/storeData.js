export const BASE = [
  { id: 1, name: "Pastel Daily Notebook", price: 35000, cat: "Notebook", theme: "Pastel", stock: 20, rating: 4.9, reviews: 28, tone: "pink", img: "/images/notebook.png", desc: "Notebook untuk mencatat ide, jadwal, dan cerita harian." },
  { id: 2, name: "Sticker Pack", price: 18000, cat: "Stickers", theme: "Cute", stock: 50, rating: 4.8, reviews: 41, tone: "sage", img: "/images/stiker-pack.png", desc: "Sticker lucu untuk mempercantik halaman jurnalmu." },
  { id: 3, name: "Washi Tape Set", price: 22000, cat: "Washi tape", theme: "Vintage", stock: 3, rating: 4.7, reviews: 19, tone: "cream", img: "/images/washi-tape-set.png", desc: "Set washi tape motif vintage, isi 6 roll." },
  { id: 4, name: "Minimal Gel Pen", price: 15000, cat: "Pens & markers", theme: "Minimal", stock: 40, rating: 4.6, reviews: 12, tone: "sage", img: "/images/minimal-gel-pen.png", desc: "Pulpen gel 0.5mm, tinta halus tidak blobor." },
  { id: 5, name: "Journaling Kit", price: 48000, cat: "Journaling", theme: "Cute", stock: 15, rating: 4.9, reviews: 33, tone: "pink", img: "/images/journaling-kit.png", desc: "Kit lengkap: stiker, kertas dekor, dan stamp." },
  { id: 6, name: "Creative Bundle", price: 65000, cat: "Journaling", theme: "Pastel", stock: 10, rating: 5.0, reviews: 22, tone: "cream", img: "/images/creative-bundle.png", desc: "Paket berisi notebook, sticker pack, dan washi tape. Lebih hemat!" },
];

export const THEMES = ["Cute", "Vintage", "Minimal", "Pastel"];
export const CATS = ["All products", "Notebook", "Stickers", "Washi tape", "Pens & markers", "Journaling"];
export const PAYS = ["Transfer Bank", "E-Wallet", "Bayar di Tempat (COD)"];
export const ORDER_STATUSES = ["Diproses", "Dikemas", "Dikirim", "Selesai"];
export const FREE_SHIP = 100000;
export const SHIP_FEE = 15000;
export const rp = (n) => "Rp" + (n || 0).toLocaleString("id-ID");

export async function hashPassword(plain) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(plain));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}