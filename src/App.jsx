import { useState, useMemo, useEffect } from "react";
import "./App.css";

const BASE = [
  { id: 1, name: "Pastel Daily Notebook", price: 35000, cat: "Notebook", theme: "Pastel", stock: 20, rating: 4.9, reviews: 28, tone: "pink", img: "/images/notebook.png", desc: "Notebook untuk mencatat ide, jadwal, dan cerita harian." },
  { id: 2, name: "Sticker Pack", price: 18000, cat: "Stickers", theme: "Cute", stock: 50, rating: 4.8, reviews: 41, tone: "sage", img: "/images/stiker pack.png", desc: "Sticker lucu untuk mempercantik halaman jurnalmu." },
  { id: 3, name: "Washi Tape Set", price: 22000, cat: "Washi tape", theme: "Vintage", stock: 3, rating: 4.7, reviews: 19, tone: "cream", img: "/images/washi tape set.png", desc: "Set washi tape motif vintage, isi 6 roll." },
  { id: 4, name: "Minimal Gel Pen", price: 15000, cat: "Pens & markers", theme: "Minimal", stock: 40, rating: 4.6, reviews: 12, tone: "sage", img: "/images/minimal gel pen.png", desc: "Pulpen gel 0.5mm, tinta halus tidak blobor." },
  { id: 5, name: "Journaling Kit", price: 48000, cat: "Journaling", theme: "Cute", stock: 15, rating: 4.9, reviews: 33, tone: "pink", img: "/images/journaling kit.png", desc: "Kit lengkap: stiker, kertas dekor, dan stamp." },
  { id: 6, name: "Creative Bundle", price: 65000, cat: "Journaling", theme: "Pastel", stock: 10, rating: 5.0, reviews: 22, tone: "cream", img: "/images/crative bundle.png", desc: "Paket berisi notebook, sticker pack, dan washi tape. Lebih hemat!" },
];

const THEMES = ["Cute", "Vintage", "Minimal", "Pastel"];
const CATS = ["All products", "Notebook", "Stickers", "Washi tape", "Pens & markers", "Journaling"];
const PAYS = ["Transfer Bank", "E-Wallet", "Bayar di Tempat (COD)"];
const FREE_SHIP = 100000;
const SHIP_FEE = 15000;

const rp = (n) => "Rp" + (n || 0).toLocaleString("id-ID");
const Stars = ({ v }) => (
  <span className="stars">
    {"★".repeat(Math.round(v))}
    {"☆".repeat(5 - Math.round(v))}
  </span>
);

const parse = () => {
  const [page, arg] = location.hash.slice(1).split("/");
  return { page: page || "home", arg };
};

const usePersist = (key, init) => {
  const [v, setV] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : init;
    } catch {
      return init;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      /* abaikan jika storage penuh/terblokir */
    }
  }, [key, v]);
  return [v, setV];
};

function ProductCard({ p, wishlist, onToggleWish, onAddCart, onGo }) {
  const wished = wishlist.includes(p.id);
  return (
    <article className="pcard">
      <div className={`thumb ${p.tone}`} onClick={() => onGo("detail", p.id)}>
        {p.img ? <img src={p.img} alt={p.name} loading="lazy" /> : <span className="ph">{p.cat}</span>}
        {p.stock === 0 ? (
          <span className="badge out">Habis</span>
        ) : (
          p.stock <= 5 && <span className="badge">Sisa {p.stock}</span>
        )}
        <button
          type="button"
          className={`heart ${wished ? "on" : ""}`}
          aria-label="Wishlist"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWish(p.id);
          }}
        >
          {wished ? "♥" : "♡"}
        </button>
      </div>
      <div className="pbody">
        <small className="muted">{p.cat}</small>
        <h3 onClick={() => onGo("detail", p.id)}>{p.name}</h3>
        <div className="rate">
          <Stars v={p.rating} /> <small>{p.rating.toFixed(1)} ({p.reviews})</small>
        </div>
        <div className="prow">
          <b className="price">{rp(p.price)}</b>
          <button
            type="button"
            className="btn sm"
            disabled={p.stock === 0}
            onClick={() => onAddCart(p.id)}
          >
            + Keranjang
          </button>
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const [route, setRoute] = useState(parse);
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState(null);
  const [cat, setCat] = useState("All products");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("new");
  const [wishlist, setWishlist] = usePersist("paperie_wish", []);
  const [cart, setCart] = usePersist("paperie_cart", {});
  const [sold, setSold] = usePersist("paperie_sold", {});
  const [orders, setOrders] = usePersist("paperie_orders", []);
  const [reviews, setReviews] = usePersist("paperie_reviews", {});
  const [cartTab, setCartTab] = useState("cart");
  const [toast, setToast] = useState("");
  const [qty, setQty] = useState(1);
  const [rv, setRv] = useState({ name: "", stars: 5, text: "" });
  const [form, setForm] = useState({ name: "", address: "", phone: "", pay: PAYS[0] });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const f = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
      setQty(1);
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);

  const { page, arg } = route;

  const go = (p, a) => {
    setMenu(false);
    const h = a ? `${p}/${a}` : p;
    if (location.hash.slice(1) === h) {
      setRoute(parse());
      window.scrollTo(0, 0);
    } else {
      location.hash = h;
    }
  };

  const openHistory = () => {
    setCartTab("history");
    go("cart");
  };

  const notify = (m) => {
    setToast(m);
    setTimeout(() => setToast(""), 2400);
  };

  const openShop = (c = "All products", t = null) => {
    setCat(c);
    setTheme(t);
    setQuery("");
    go("shop");
  };

  const products = useMemo(
    () =>
      BASE.map((p) => {
        const rvs = reviews[p.id] || [];
        const n = p.reviews + rvs.length;
        const avg = (p.rating * p.reviews + rvs.reduce((s, r) => s + r.stars, 0)) / n;
        return { ...p, stock: Math.max(0, p.stock - (sold[p.id] || 0)), reviews: n, rating: avg };
      }),
    [sold, reviews]
  );

  const byId = (id) => products.find((p) => p.id === +id);

  const list = useMemo(() => {
    const l = products.filter(
      (p) =>
        (cat === "All products" || p.cat === cat) &&
        (!theme || p.theme === theme) &&
        p.name.toLowerCase().includes(query.toLowerCase())
    );
    if (sort === "low") return [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...l].sort((a, b) => b.price - a.price);
    if (sort === "rating") return [...l].sort((a, b) => b.rating - a.rating);
    return [...l].reverse();
  }, [products, cat, theme, query, sort]);

  const toggleWish = (id) =>
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  const addToCart = (id, n = 1) => {
    const p = byId(id);
    if (!p) return;
    const q = (cart[id] || 0) + n;
    if (q > p.stock) return notify(`Stok tidak mencukupi (sisa ${p.stock}).`);
    setCart({ ...cart, [id]: q });
    notify(`${p.name} ditambahkan ke keranjang ♡`);
  };

  const changeQty = (id, d) => {
    const p = byId(id);
    if (!p) return;
    const q = (cart[id] || 0) + d;
    if (q > p.stock) return notify(`Stok tidak mencukupi (sisa ${p.stock}).`);
    const next = { ...cart };
    q <= 0 ? delete next[id] : (next[id] = q);
    setCart(next);
  };

  const cartItems = Object.entries(cart)
    .map(([id, q]) => ({ ...byId(id), qty: q }))
    .filter((i) => i.id);
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIP ? 0 : SHIP_FEE;
  const total = subtotal + shipping;

  const goCheckout = () =>
    cartItems.length === 0 ? notify("Keranjang kosong, tambahkan produk dulu.") : go("checkout");

  const submitOrder = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Nama wajib diisi";
    if (!form.address.trim()) e.address = "Alamat wajib diisi";
    if (!/^[0-9]{9,14}$/.test(form.phone)) e.phone = "Nomor telepon 9-14 digit angka";
    setErrors(e);
    if (Object.keys(e).length) return;

    const over = cartItems.find((i) => i.qty > i.stock);
    if (over) return notify(`Stok ${over.name} tidak mencukupi.`);

    const s = { ...sold };
    cartItems.forEach((i) => {
      s[i.id] = (s[i.id] || 0) + i.qty;
    });
    setSold(s);

    const orderId = `PPR-${String(orders.length + 1).padStart(3, "0")}-${Date.now().toString().slice(-4)}`;
    setOrders([
      {
        id: orderId,
        date: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }),
        items: cartItems.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        subtotal,
        shipping,
        total,
        status: "Diproses",
        ...form,
      },
      ...orders,
    ]);
    setCart({});
    setForm({ name: "", address: "", phone: "", pay: PAYS[0] });
    go("done");
  };

  const reorder = (o) => {
    const n = { ...cart };
    o.items.forEach((it) => {
      const p = byId(it.id);
      if (p && p.stock > 0) {
        n[it.id] = Math.min((n[it.id] || 0) + it.qty, p.stock);
      }
    });
    setCart(n);
    setCartTab("cart");
    notify("Produk ditambahkan ke keranjang ♡");
  };

  const submitReview = () => {
    if (!rv.name.trim() || !rv.text.trim()) return notify("Nama dan ulasan wajib diisi.");
    setReviews({
      ...reviews,
      [arg]: [{ ...rv, date: new Date().toLocaleDateString("id-ID") }, ...(reviews[arg] || [])],
    });
    setRv({ name: "", stars: 5, text: "" });
    notify("Terima kasih atas ulasanmu ♡");
  };

  const renderCard = (p) => (
    <ProductCard
      key={p.id}
      p={p}
      wishlist={wishlist}
      onToggleWish={toggleWish}
      onAddCart={addToCart}
      onGo={go}
    />
  );

  const sel = page === "detail" ? byId(arg) : null;
  const related = sel
    ? products.filter((p) => p.id !== sel.id && (p.cat === sel.cat || p.theme === sel.theme)).slice(0, 4)
    : [];

  return (
    <div className="app">
      <div className="topbar">🚚 Gratis ongkir untuk belanja min. {rp(FREE_SHIP)}</div>
      <header className="header">
        <div className="container hdr">
          <div className="logo" onClick={() => go("home")}>PAPERIE</div>
          <nav className={`nav ${menu ? "open" : ""}`}>
            <a onClick={() => go("home")}>Home</a>
            <a onClick={() => openShop()}>Shop</a>
            <a onClick={() => openShop("Journaling")}>Bundles</a>
            <a onClick={() => go("wishlist")}>Wishlist</a>
          </nav>
          <input
            className="search"
            placeholder="Cari stationery..."
            aria-label="Cari produk"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (page !== "shop") go("shop");
            }}
          />
          <div className="icons">
            <button type="button" className="icon" aria-label="Wishlist" onClick={() => go("wishlist")}>
              ♡{wishlist.length > 0 && <i>{wishlist.length}</i>}
            </button>
            <button
              type="button"
              className="icon"
              aria-label="Keranjang"
              onClick={() => {
                setCartTab("cart");
                go("cart");
              }}
            >
              🛒{cartCount > 0 && <i>{cartCount}</i>}
            </button>
            <button type="button" className="icon burger" aria-label="Menu" onClick={() => setMenu(!menu)}>
              {menu ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        {page === "home" && (
          <>
            <section className="hero">
              <div>
                <span className="pill">NEW COLLECTION</span>
                <h1>Make every page <span>a little happier ♡</span></h1>
                <p>Temukan teman baru untuk setiap ide kreatifmu: stationery, journaling, dan art goods pilihan.</p>
                <div className="row">
                  <button type="button" className="btn lg" onClick={() => openShop()}>Belanja sekarang</button>
                  <button type="button" className="btn lg ghost" onClick={() => openShop("Journaling")}>Lihat bundle</button>
                </div>
              </div>
              <div className="hero-art"><img src={products[5].img} alt="Creative Bundle" /></div>
            </section>

            <section className="perks">
              {[
                ["🚚", "Gratis ongkir", `Min. belanja ${rp(FREE_SHIP)}`],
                ["🔒", "Pembayaran aman", "Transfer, e-wallet, COD"],
                ["🎁", "Bundle hemat", "Paket stationery spesial"],
                ["↩️", "Mudah dikembalikan", "Jika produk rusak"],
              ].map(([i, t, d]) => (
                <div className="perk" key={t}>
                  <span>{i}</span>
                  <div><b>{t}</b><small className="muted">{d}</small></div>
                </div>
              ))}
            </section>

            <h2>Belanja berdasarkan tema</h2>
            <div className="themes">
              {THEMES.map((t, i) => (
                <button
                  type="button"
                  key={t}
                  className={`theme ${["pink", "cream", "sage", "pink"][i]}`}
                  onClick={() => openShop("All products", t)}
                >
                  {t}
                </button>
              ))}
            </div>

            <h2>Best sellers</h2>
            <div className="grid">
              {[...products].sort((a, b) => b.reviews - a.reviews).slice(0, 4).map(renderCard)}
            </div>

            <h2>New arrivals</h2>
            <div className="grid">
              {products.slice(-4).reverse().map(renderCard)}
            </div>
          </>
        )}

        {page === "shop" && (
          <>
            <h1 className="ptitle">Explore the collection</h1>
            <div className="toolbar">
              <div className="chips">
                {CATS.map((c) => (
                  <button type="button" key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(c)}>
                    {c}
                  </button>
                ))}
              </div>
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Urutkan">
                <option value="new">Terbaru</option>
                <option value="low">Harga terendah</option>
                <option value="high">Harga tertinggi</option>
                <option value="rating">Rating tertinggi</option>
              </select>
            </div>
            <div className="chips">
              {THEMES.map((t) => (
                <button
                  type="button"
                  key={t}
                  className={`chip soft ${theme === t ? "on" : ""}`}
                  onClick={() => setTheme(theme === t ? null : t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <p className="muted">{list.length} produk ditemukan</p>
            {list.length === 0 ? (
              <div className="empty">Produk tidak ditemukan. <a onClick={() => openShop()}>Reset filter</a></div>
            ) : (
              <div className="grid">{list.map(renderCard)}</div>
            )}
          </>
        )}

        {page === "detail" &&
          (!sel ? (
            <div className="empty">Produk tidak ditemukan. <a onClick={() => openShop()}>Kembali ke toko</a></div>
          ) : (
            <>
              <p className="crumb">
                <a onClick={() => go("home")}>Home</a> / <a onClick={() => openShop(sel.cat)}>{sel.cat}</a> / {sel.name}
              </p>
              <div className="detail">
                <div className={`gallery ${sel.tone}`}>
                  {sel.img ? <img src={sel.img} alt={sel.name} /> : <span className="ph">{sel.name}</span>}
                </div>
                <div className="info card">
                  <span className="pill">{sel.theme}</span>
                  <h1>{sel.name}</h1>
                  <div className="rate">
                    <Stars v={sel.rating} /> <b>{sel.rating.toFixed(1)}/5</b>{" "}
                    <span className="muted">• {sel.reviews} ulasan</span>
                  </div>
                  <div className="price big">{rp(sel.price)}</div>
                  <p>{sel.desc}</p>
                  <p className={sel.stock <= 5 ? "warn" : "muted"}>
                    {sel.stock === 0 ? "Stok habis" : `Stok tersedia: ${sel.stock}`}
                  </p>
                  <div className="row wrap">
                    <div className="qty">
                      <button type="button" aria-label="Kurangi" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                      <span>{qty}</span>
                      <button type="button" aria-label="Tambah" onClick={() => setQty(Math.min(sel.stock || 1, qty + 1))}>+</button>
                    </div>
                    <button type="button" className="btn lg" disabled={sel.stock === 0} onClick={() => addToCart(sel.id, qty)}>
                      Tambah ke keranjang
                    </button>
                    <button type="button" className="btn ghost lg" onClick={() => toggleWish(sel.id)}>
                      {wishlist.includes(sel.id) ? "♥ Di wishlist" : "♡ Wishlist"}
                    </button>
                  </div>
                  {sel.id !== 6 && (
                    <div className="bundle">
                      <b>Stationery Bundle</b>
                      <p>Notebook, sticker pack, dan washi tape. Mulai Rp65.000.</p>
                      <button type="button" className="btn white" onClick={() => go("detail", 6)}>Lihat bundle</button>
                    </div>
                  )}
                </div>
              </div>

              <h2>Ulasan pembeli</h2>
              <div className="reviews">
                <div className="card">
                  <h3>Tulis ulasan</h3>
                  <input placeholder="Nama" value={rv.name} onChange={(e) => setRv({ ...rv, name: e.target.value })} />
                  <select value={rv.stars} onChange={(e) => setRv({ ...rv, stars: +e.target.value })}>
                    {[5, 4, 3, 2, 1].map((s) => (
                      <option key={s} value={s}>{"★".repeat(s)} ({s})</option>
                    ))}
                  </select>
                  <textarea
                    rows="3"
                    placeholder="Ceritakan pengalamanmu..."
                    value={rv.text}
                    onChange={(e) => setRv({ ...rv, text: e.target.value })}
                  />
                  <button type="button" className="btn" onClick={submitReview}>Kirim ulasan</button>
                </div>
                <div className="list">
                  {(reviews[sel.id] || []).length === 0 && (
                    <p className="muted">Belum ada ulasan baru. Jadilah yang pertama!</p>
                  )}
                  {(reviews[sel.id] || []).map((r, i) => (
                    <div className="card" key={i}>
                      <div className="row between"><b>{r.name}</b><small className="muted">{r.date}</small></div>
                      <Stars v={r.stars} />
                      <p>{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {related.length > 0 && (
                <>
                  <h2>Produk terkait</h2>
                  <div className="grid">{related.map(renderCard)}</div>
                </>
              )}
            </>
          ))}

        {page === "wishlist" && (
          <>
            <h1 className="ptitle">My Wishlist ♡</h1>
            {wishlist.length === 0 ? (
              <div className="empty">Wishlist masih kosong. <a onClick={() => openShop()}>Cari produk</a></div>
            ) : (
              <div className="grid">
                {wishlist.map((id) => byId(id)).filter(Boolean).map(renderCard)}
              </div>
            )}
          </>
        )}

        {page === "cart" && (
          <>
            <div className="tabs">
              <button
                type="button"
                className={`tab ${cartTab === "cart" ? "on" : ""}`}
                onClick={() => setCartTab("cart")}
              >
                🛒 Keranjang ({cartCount})
              </button>
              <button
                type="button"
                className={`tab ${cartTab === "history" ? "on" : ""}`}
                onClick={() => setCartTab("history")}
              >
                🧾 Riwayat ({orders.length})
              </button>
            </div>

            {cartTab === "cart" &&
              (cartItems.length === 0 ? (
                <div className="empty">Keranjang kosong. <a onClick={() => openShop()}>Mulai belanja</a></div>
              ) : (
                <div className="cols">
                  <div className="list">
                    {cartItems.map((i) => (
                      <div className="litem" key={i.id}>
                        <div className={`mini ${i.tone}`} onClick={() => go("detail", i.id)}>
                          {i.img && <img src={i.img} alt={i.name} />}
                        </div>
                        <div className="grow">
                          <b>{i.name}</b>
                          <div className="muted">{rp(i.price)}</div>
                        </div>
                        <div className="qty">
                          <button type="button" aria-label="Kurangi" onClick={() => changeQty(i.id, -1)}>−</button>
                          <span>{i.qty}</span>
                          <button type="button" aria-label="Tambah" onClick={() => changeQty(i.id, 1)}>+</button>
                        </div>
                        <b className="price w">{rp(i.price * i.qty)}</b>
                      </div>
                    ))}
                  </div>
                  <aside className="card summary">
                    <h3>Ringkasan</h3>
                    <div className="row between"><span>Subtotal</span><b>{rp(subtotal)}</b></div>
                    <div className="row between"><span>Ongkir</span><b>{shipping === 0 ? "Gratis" : rp(shipping)}</b></div>
                    {shipping > 0 && (
                      <small className="warn">Belanja {rp(FREE_SHIP - subtotal)} lagi untuk gratis ongkir</small>
                    )}
                    <div className="row between tot"><span>Total</span><b className="price">{rp(total)}</b></div>
                    <button type="button" className="btn lg full" onClick={goCheckout}>Lanjut ke checkout →</button>
                  </aside>
                </div>
              ))}

            {cartTab === "history" &&
              (orders.length === 0 ? (
                <div className="empty">Belum ada riwayat belanja.</div>
              ) : (
                <div className="list">
                  {orders.map((o) => (
                    <div className="card" key={o.id}>
                      <div className="row between wrap"><b>{o.id}</b><span className="status">{o.status}</span></div>
                      <small className="muted">{o.date} • {o.pay}</small>
                      {o.items.map((it) => (
                        <div className="row between oitem" key={it.id}>
                          <span>{it.name} × {it.qty}</span>
                          <span>{rp(it.price * it.qty)}</span>
                        </div>
                      ))}
                      <div className="row between oitem">
                        <span className="muted">Ongkir</span>
                        <span>{o.shipping === 0 ? "Gratis" : rp(o.shipping)}</span>
                      </div>
                      <div className="row between tot"><span>Total</span><b className="price">{rp(o.total)}</b></div>
                      <small className="muted">Dikirim ke: {o.name} • {o.address} • {o.phone}</small>
                      <div>
                        <button type="button" className="btn sm" onClick={() => reorder(o)}>Beli lagi</button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
          </>
        )}

        {page === "checkout" && (
          <div className="cols">
            <div className="card">
              <h1 className="ptitle">Checkout</h1>
              {[
                ["name", "Nama penerima"],
                ["phone", "Nomor telepon"],
                ["address", "Alamat pengiriman"],
              ].map(([k, label]) => (
                <label key={k} className="field">
                  {label}
                  <input
                    value={form[k]}
                    inputMode={k === "phone" ? "numeric" : "text"}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                  {errors[k] && <span className="err">{errors[k]}</span>}
                </label>
              ))}
              <div className="field">
                Metode pembayaran
                {PAYS.map((p) => (
                  <label key={p} className="radio">
                    <input type="radio" checked={form.pay === p} onChange={() => setForm({ ...form, pay: p })} /> {p}
                  </label>
                ))}
              </div>
              <p className="muted">Pembayaran masih berupa simulasi.</p>
            </div>
            <aside className="card summary">
              <h3>Pesananmu</h3>
              {cartItems.map((i) => (
                <div className="row between oitem" key={i.id}>
                  <span>{i.name} × {i.qty}</span>
                  <span>{rp(i.price * i.qty)}</span>
                </div>
              ))}
              <div className="row between oitem">
                <span className="muted">Ongkir</span>
                <span>{shipping === 0 ? "Gratis" : rp(shipping)}</span>
              </div>
              <div className="row between tot"><span>Total</span><b className="price">{rp(total)}</b></div>
              <button type="button" className="btn lg full" onClick={submitOrder}>Bayar sekarang</button>
              <button type="button" className="btn ghost full" onClick={() => go("cart")}>← Kembali ke keranjang</button>
            </aside>
          </div>
        )}

        {page === "done" && (
          <div className="card center">
            <div className="big-ico">🎉</div>
            <h1>Pesanan berhasil dicatat ♡</h1>
            <p>Nomor pesanan: <b>{orders[0]?.id}</b></p>
            <div className="row wrap" style={{ justifyContent: "center" }}>
              <button type="button" className="btn" onClick={() => openShop()}>Lanjut belanja</button>
              <button type="button" className="btn sage" onClick={openHistory}>Lihat riwayat</button>
            </div>
          </div>
        )}
      </main>

      {toast && <div className="toast" role="status">{toast}</div>}
      <footer className="footer">
        <div className="container fgrid">
          <div>
            <div className="logo">PAPERIE</div>
            <p>Stationery & Art Shop untuk journaling dan berkarya.</p>
          </div>
          <div>
            <b>Belanja</b>
            <a onClick={() => openShop()}>Semua produk</a>
            <a onClick={() => openShop("Journaling")}>Bundle</a>
            <a onClick={() => go("wishlist")}>Wishlist</a>
          </div>
          <div>
            <b>Bantuan</b>
            <span>Gratis ongkir min. {rp(FREE_SHIP)}</span>
            <span>hello@paperie.id</span>
          </div>
        </div>
        <div className="copy">© {new Date().getFullYear()} PAPERIE • Prototype Kelompok 2</div>
      </footer>
    </div>
  );
}