import { useState, useMemo } from "react";
import "./App.css";

const INITIAL_PRODUCTS = [
  { id: 1, name: "Pastel Daily Notebook", price: 35000, cat: "Notebook", theme: "Pastel", stock: 20, rating: 4.9, reviews: 28, tone: "pink", img: "/images/notebook.png", desc: "Notebook untuk mencatat ide, jadwal, dan cerita harian." },
  { id: 2, name: "Sticker Pack", price: 18000, cat: "Stickers", theme: "Cute", stock: 50, rating: 4.8, reviews: 41, tone: "sage", img: "/images/stiker pack.png", desc: "Sticker lucu untuk mempercantik halaman jurnalmu." },
  { id: 3, name: "Washi Tape Set", price: 22000, cat: "Washi tape", theme: "Vintage", stock: 3, rating: 4.7, reviews: 19, tone: "cream", img: "/images/washi tape set.png", desc: "Set washi tape motif vintage, isi 6 roll." },
  { id: 4, name: "Minimal Gel Pen", price: 15000, cat: "Pens & markers", theme: "Minimal", stock: 40, rating: 4.6, reviews: 12, tone: "sage", img: "/images/minimal gel pen.png", desc: "Pulpen gel 0.5mm, tinta halus tidak blobor." },
  { id: 5, name: "Journaling Kit", price: 48000, cat: "Journaling", theme: "Cute", stock: 15, rating: 4.9, reviews: 33, tone: "pink", img: "/images/journaling kit.png", desc: "Kit lengkap: stiker, kertas dekor, dan stamp." },
  { id: 6, name: "Creative Bundle", price: 65000, cat: "Journaling", theme: "Pastel", stock: 10, rating: 5.0, reviews: 22, tone: "cream", img: "/images/crative bundle.png", desc: "Paket berisi notebook, sticker pack, dan washi tape. Lebih hemat!" },
];
const THEMES = ["Cute", "Vintage", "Minimal", "Pastel"];
const CATS = ["All products", "Notebook", "Stickers", "Washi tape", "Pens & markers", "Journaling"];
const rp = (n) => "Rp" + n.toLocaleString("id-ID");

export default function App() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [page, setPage] = useState("home");
  const [selectedId, setSelectedId] = useState(1);
  const [theme, setTheme] = useState(null);
  const [cat, setCat] = useState("All products");
  const [query, setQuery] = useState("");
  const [wishlist, setWishlist] = useState([2, 3]);
  const [cart, setCart] = useState({}); // { productId: qty }
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({ name: "", address: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [orders, setOrders] = useState([]);

  const byId = (id) => products.find((p) => p.id === id);
  const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 2200); };
  const go = (p) => { setPage(p); window.scrollTo(0, 0); };

  const filtered = useMemo(() => products.filter((p) =>
    (cat === "All products" || p.cat === cat) &&
    (!theme || p.theme === theme) &&
    p.name.toLowerCase().includes(query.toLowerCase())), [products, cat, theme, query]);

  const toggleWish = (id) => setWishlist((w) => w.includes(id) ? w.filter((x) => x !== id) : [...w, id]);

  const addToCart = (id) => {
    const p = byId(id), qty = (cart[id] || 0) + 1;
    if (qty > p.stock) return notify(`Stok tidak mencukupi (sisa ${p.stock}).`);
    setCart({ ...cart, [id]: qty });
    notify(`${p.name} ditambahkan ke keranjang ♡`);
  };
  const changeQty = (id, d) => {
    const qty = (cart[id] || 0) + d, p = byId(id);
    if (qty > p.stock) return notify(`Stok tidak mencukupi (sisa ${p.stock}).`);
    const next = { ...cart };
    qty <= 0 ? delete next[id] : (next[id] = qty);
    setCart(next);
  };

  const cartItems = Object.entries(cart).map(([id, qty]) => ({ ...byId(+id), qty }));
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);

  const goCheckout = () => {
    if (cartItems.length === 0) return notify("Keranjang kosong, tambahkan produk dulu."); // TC-01
    go("checkout");
  };

  const submitOrder = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Nama wajib diisi";
    if (!form.address.trim()) e.address = "Alamat wajib diisi";
    if (!/^[0-9]{9,14}$/.test(form.phone)) e.phone = "Nomor telepon 9-14 digit";
    setErrors(e);
    if (Object.keys(e).length) return; // TC-03
    const over = cartItems.find((i) => i.qty > i.stock);
    if (over) return notify(`Stok ${over.name} tidak mencukupi.`); // TC-02
    setProducts(products.map((p) => cart[p.id] ? { ...p, stock: p.stock - cart[p.id] } : p)); // TC-04
    setOrders([{ id: "PPR-" + String(orders.length + 1).padStart(3, "0"), items: cartItems, total: subtotal, ...form }, ...orders]);
    setCart({}); setForm({ name: "", address: "", phone: "" });
    go("done");
  };

  const Card = ({ p }) => (
    <div className="pcard">
      <div className={`thumb ${p.tone}`} onClick={() => { setSelectedId(p.id); go("detail"); }}>
        {p.img ? <img src={p.img} alt={p.name} className="thumb-img" /> : <div className="thumb-inner"><span>{p.cat}</span></div>}
        <button className={`heart ${wishlist.includes(p.id) ? "on" : ""}`} onClick={(e) => { e.stopPropagation(); toggleWish(p.id); }} aria-label="wishlist">
          {wishlist.includes(p.id) ? "♥" : "♡"}
        </button>
      </div>
      <h4>{p.name}</h4>
      <div className="price">{rp(p.price)}</div>
      <small className="muted">{p.stock > 0 ? `Stok ${p.stock}` : "Habis"}</small>
    </div>
  );

  const sel = byId(selectedId);

  return (
    <div className="app">
      <header className="nav">
        <div className="logo" onClick={() => go("home")}>PAPERIE</div>
        <nav>
          <a onClick={() => go("home")}>Home</a>
          <a onClick={() => { setTheme(null); setCat("All products"); go("shop"); }}>Shop</a>
          <a onClick={() => { setTheme(null); setCat("Journaling"); go("shop"); }}>Bundles</a>
        </nav>
        <input className="search" placeholder="Search products" value={query}
          onChange={(e) => { setQuery(e.target.value); setPage("shop"); }} />
        <button className="icon" onClick={() => go("wishlist")}>♡ {wishlist.length}</button>
        <button className="icon" onClick={() => go("cart")}>🛒 {cartCount}</button>
      </header>

      <main>
        {page === "home" && (<>
          <section className="hero">
            <div>
              <h1>MAKE EVERY PAGE<br /><span>A LITTLE HAPPIER ♡</span></h1>
              <p>Temukan teman baru untuk setiap ide kreatifmu.</p>
              <button className="btn sage" onClick={() => go("shop")}>SHOP NOW</button>
            </div>
            <div className="hero-art">JOURNAL<br />TIME</div>
          </section>
          <h2>Shop by theme</h2>
          <div className="themes">
            {THEMES.map((t, i) => (
              <button key={t} className={`theme ${["pink", "cream", "sage", "pink"][i]}`}
                onClick={() => { setTheme(t); setCat("All products"); go("shop"); }}>{t}</button>
            ))}
          </div>
          <h2>Best sellers</h2>
          <div className="grid">{products.slice(0, 4).map((p) => <Card key={p.id} p={p} />)}</div>
        </>)}

        {page === "shop" && (<>
          <h2>Explore the collection</h2>
          <p className="muted">Cari produk untuk melengkapi journaling-mu {theme && <b>• Tema: {theme} <a onClick={() => setTheme(null)}>(hapus)</a></b>}</p>
          <div className="shop">
            <aside className="filter">
              <h3>Filter</h3>
              {CATS.map((c) => (
                <label key={c}><input type="radio" checked={cat === c} onChange={() => setCat(c)} /> {c}</label>
              ))}
            </aside>
            <div>
              {filtered.length === 0 ? <p className="muted">Produk tidak ditemukan.</p>
                : <div className="grid">{filtered.map((p) => <Card key={p.id} p={p} />)}</div>}
            </div>
          </div>
        </>)}

        {page === "detail" && sel && (
          <div className="detail">
            <div className={`gallery ${sel.tone}`}>{sel.img ? <img src={sel.img} alt={sel.name} className="thumb-img" /> : <div className="thumb-inner big">{sel.name.toUpperCase()}</div>}</div>
            <div className="info">
              <h2>{sel.name}</h2>
              <div className="price big">{rp(sel.price)}</div>
              <div className="stars">{"★".repeat(Math.round(sel.rating))} <b>{sel.rating}/5 • {sel.reviews} reviews</b></div>
              <p>{sel.desc}</p>
              <p className="muted">Stok tersedia: {sel.stock}</p>
              <div className="row">
                <button className="btn" disabled={sel.stock === 0} onClick={() => addToCart(sel.id)}>ADD TO CART</button>
                <button className="link" onClick={() => toggleWish(sel.id)}>{wishlist.includes(sel.id) ? "♥ In wishlist" : "♡ Add to wishlist"}</button>
              </div>
              <div className="bundle">
                <h3>Stationery Bundle</h3>
                <p>Paket berisi notebook, sticker pack, dan washi tape. Lebih praktis untuk memulai journaling!</p>
                <div className="row"><b className="price">Mulai Rp65.000</b>
                  <button className="btn white" onClick={() => { setSelectedId(6); }}>VIEW BUNDLE</button></div>
              </div>
            </div>
          </div>
        )}

        {page === "wishlist" && (<>
          <h2>My Wishlist ♡</h2>
          {wishlist.length === 0 ? <p className="muted">Wishlist masih kosong.</p> :
            <div className="list">{wishlist.map((id) => { const p = byId(id); return (
              <div className="litem" key={id}>
                <div className={`mini ${p.tone}`} style={p.img ? { backgroundImage: `url(${p.img})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined} />
                <div className="grow"><b>{p.name}</b><div className="price">{rp(p.price)}</div></div>
                <button className="btn small" onClick={() => addToCart(id)}>Add to cart</button>
                <button className="heart on static" onClick={() => toggleWish(id)}>♥</button>
              </div>); })}</div>}
        </>)}

        {page === "cart" && (<>
          <h2>Shopping Cart 🛒</h2>
          {cartItems.length === 0 ? <p className="muted">Keranjang kosong.</p> :
            <div className="list">{cartItems.map((i) => (
              <div className="litem" key={i.id}>
                <div className={`mini ${i.tone}`} style={i.img ? { backgroundImage: `url(${i.img})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined} />
                <div className="grow"><b>{i.name}</b><div className="muted">{rp(i.price)}</div></div>
                <div className="qty"><button onClick={() => changeQty(i.id, -1)}>−</button><span>{i.qty}</span><button onClick={() => changeQty(i.id, 1)}>+</button></div>
                <b className="price w">{rp(i.price * i.qty)}</b>
              </div>))}</div>}
          <div className="summary">
            <div className="row between"><span>Subtotal</span><b>{rp(subtotal)}</b></div>
            <div className="row between"><span>Shipping</span><span className="muted">Calculated</span></div>
            <button className="btn full" onClick={goCheckout}>PROCEED TO CHECKOUT →</button>
          </div>
        </>)}

        {page === "checkout" && (
          <div className="checkout">
            <h2>Checkout</h2>
            {[["name", "Nama penerima"], ["address", "Alamat pengiriman"], ["phone", "Nomor telepon"]].map(([k, label]) => (
              <label key={k} className="field">{label}
                <input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
                {errors[k] && <span className="err">{errors[k]}</span>}
              </label>))}
            <div className="row between"><span>Total</span><b className="price">{rp(subtotal)}</b></div>
            <button className="btn full" onClick={submitOrder}>BAYAR SEKARANG</button>
            <p className="muted">Pembayaran masih berupa simulasi.</p>
          </div>
        )}

        {page === "done" && (
          <div className="checkout center">
            <h2>Pesanan berhasil dicatat ♡</h2>
            <p>Nomor pesanan: <b>{orders[0]?.id}</b></p>
            <button className="btn" onClick={() => go("shop")}>Lanjut belanja</button>
          </div>
        )}
      </main>

      {toast && <div className="toast">{toast}</div>}
      <footer>PAPERIE • STATIONERY & ART SHOP</footer>
    </div>
  );
}