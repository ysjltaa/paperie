import { useState, useEffect } from "react";
import { CATS, FREE_SHIP, ORDER_STATUSES, PAYS, rp, THEMES } from "../data/storeData";
import { ProductCard } from "../components/SharedUI";

export function WishlistPage({ wishlist, byId, onToggleWish, onAddCart, onBuyNow, onGo, onOpenShop }) {
  const items = wishlist.map((id) => byId(id)).filter(Boolean);
  return (
    <>
      <div className="row between wrap" style={{ marginTop: 28 }}>
        <div>
          <span className="pill">WISHLIST</span>
        </div>
        {items.length > 0 && (
          <button className="btn sm ghost" onClick={() => onOpenShop()}>
            Tambah produk lain
          </button>
        )}
      </div>
      <p className="muted">{items.length} produk tersimpan</p>
      {items.length === 0
        ? <div className="empty">Wishlist masih kosong. <a onClick={() => onOpenShop()}>Cari produk</a></div>
        : <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} wishlist={wishlist} onToggleWish={onToggleWish} onAddCart={onAddCart} onBuyNow={onBuyNow} onGo={onGo} />)}</div>}
    </>
  );
}

export function CartPage({ cartItems, cartCount, subtotal, shipping, total, cartTab, setCartTab, orders, user, onChangeQty, onGoCheckout, onReorder, onGo, onOpenShop }) {
  const visibleOrders = user
    ? (user.role === "admin" ? orders : orders.filter((o) => o.ownerEmail === user.email))
    : orders;

  return (
    <>
      <div className="tabs">
        <button className={`tab ${cartTab === "cart" ? "on" : ""}`} onClick={() => setCartTab("cart")}>🛒 Keranjang ({cartCount})</button>
        <button className={`tab ${cartTab === "history" ? "on" : ""}`} onClick={() => setCartTab("history")}>🧾 Riwayat ({visibleOrders.length})</button>
      </div>

      {cartTab === "cart" && (cartItems.length === 0
        ? <div className="empty">Keranjang kosong. <a onClick={() => onOpenShop()}>Mulai belanja</a></div>
        : (
          <div className="cols">
            <div className="list">
              {cartItems.map((i) => (
                <div className="litem" key={i.id}>
                  <div className={`mini ${i.tone}`} onClick={() => onGo("detail", i.id)}>{i.img && <img src={i.img} alt={i.name} />}</div>
                  <div className="grow"><b>{i.name}</b><div className="muted">{rp(i.price)}</div></div>
                  <div className="qty">
                    <button aria-label="Kurangi" onClick={() => onChangeQty(i.id, -1)}>−</button>
                    <span>{i.qty}</span>
                    <button aria-label="Tambah" onClick={() => onChangeQty(i.id, 1)}>+</button>
                  </div>
                  <b className="price w">{rp(i.price * i.qty)}</b>
                </div>
              ))}
            </div>
            <aside className="card summary">
              <h3>Ringkasan</h3>
              <div className="row between"><span>Subtotal</span><b>{rp(subtotal)}</b></div>
              <div className="row between"><span>Ongkir</span><b>{shipping === 0 ? "Gratis" : rp(shipping)}</b></div>
              {shipping > 0 && <small className="warn">Belanja {rp(FREE_SHIP - subtotal)} lagi untuk gratis ongkir</small>}
              <div className="row between tot"><span>Total</span><b className="price">{rp(total)}</b></div>
              <button className="btn lg full" onClick={onGoCheckout}>Lanjut ke pembayaran →</button>
            </aside>
          </div>
        ))}

      {cartTab === "history" && (visibleOrders.length === 0
        ? <div className="empty">Belum ada riwayat belanja.</div>
        : (
          <div className="list">
            {visibleOrders.map((o) => (
              <div className="card" key={o.id}>
                <div className="row between wrap"><b>{o.id}</b><span className="status">{o.status || "Diproses"}</span></div>
                <small className="muted">{o.date} • {o.pay}</small>
                {o.items.map((it) => <div className="row between oitem" key={it.id}><span>{it.name} × {it.qty}</span><span>{rp(it.price * it.qty)}</span></div>)}
                <div className="row between oitem"><span className="muted">Ongkir</span><span>{!o.shipping ? "Gratis" : rp(o.shipping)}</span></div>
                <div className="row between tot"><span>Total</span><b className="price">{rp(o.total)}</b></div>
                <small className="muted">Dikirim ke: {o.name} • {o.address} • {o.phone}</small>
                <div className="row wrap" style={{ marginTop: 10 }}>
                  <button className="btn sm ghost" onClick={() => onGo("order", o.id)}>Detail pesanan</button>
                  <button className="btn sm" onClick={() => onReorder(o)}>Beli lagi</button>
                </div>
              </div>
            ))}
          </div>
        ))}
    </>
  );
}

export function OrderDetailPage({ order, user, onGo }) {
  if (!order) {
    return (
      <div className="empty">
        Pesanan tidak ditemukan. <a onClick={() => onGo("cart")}>Kembali ke riwayat</a>
      </div>
    );
  }

  if (order.ownerEmail && user?.role !== "admin" && (!user || order.ownerEmail !== user.email)) {
    return (
      <div className="card center">
        <div className="big-ico">🔒</div>
        <h1>Akses ditolak</h1>
        <p className="muted">Pesanan <b>{order.id}</b> bukan milik akun yang sedang masuk.</p>
        <button className="btn" onClick={() => onGo("account")}>Masuk dengan akun pemilik</button>
      </div>
    );
  }

  return (
    <div className="card" style={{ marginTop: 28 }}>
      <button className="btn sm ghost" onClick={() => onGo("cart")}>← Kembali</button>
      <div className="row between wrap" style={{ marginTop: 14 }}>
        <h1 className="ptitle" style={{ margin: 0 }}>Detail Pesanan {order.id}</h1>
        <span className="status">{order.status}</span>
      </div>
      <p className="muted">{order.date} • Metode: {order.pay}</p>
      <hr style={{ border: 0, borderTop: "1px solid var(--line)", margin: "14px 0" }} />
      {order.items.map((it) => (
        <div className="row between oitem" key={it.id}>
          <span>{it.name} × {it.qty}</span>
          <b>{rp(it.price * it.qty)}</b>
        </div>
      ))}
      <div className="row between oitem"><span className="muted">Ongkir</span><span>{!order.shipping ? "Gratis" : rp(order.shipping)}</span></div>
      <div className="row between tot"><span>Total Bayar</span><b className="price">{rp(order.total)}</b></div>
      <p style={{ marginTop: 14 }}><b>Penerima:</b> {order.name} ({order.phone})<br /><b>Alamat:</b> {order.address}</p>
    </div>
  );
}

export function CheckoutPage({ form, setForm, errors, cartItems, shipping, total, onSubmitOrder, onGo }) {
  return (
    <div className="cols">
      <div className="card">
        <h1 className="ptitle">Pembayaran & Checkout</h1>
        {[["name", "Nama penerima"], ["phone", "Nomor telepon"], ["address", "Alamat pengiriman"]].map(([k, label]) => (
          <label key={k} className="field">{label}
            <input value={form[k]} inputMode={k === "phone" ? "numeric" : "text"} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            {errors[k] && <span className="err">{errors[k]}</span>}
          </label>
        ))}
        <div className="field">Metode pembayaran
          {PAYS.map((p) => <label key={p} className="radio"><input type="radio" checked={form.pay === p} onChange={() => setForm({ ...form, pay: p })} /> {p}</label>)}
        </div>
        <p className="muted">Pembayaran berupa simulasi untuk keperluan prototype & pengujian.</p>
      </div>
      <aside className="card summary">
        <h3>Ringkasan pembayaran</h3>
        {cartItems.map((i) => <div className="row between oitem" key={i.id}><span>{i.name} × {i.qty}</span><span>{rp(i.price * i.qty)}</span></div>)}
        <div className="row between oitem"><span className="muted">Ongkir</span><span>{shipping === 0 ? "Gratis" : rp(shipping)}</span></div>
        <div className="row between tot"><span>Total</span><b className="price">{rp(total)}</b></div>
        <button className="btn lg full" onClick={onSubmitOrder}>Konfirmasi & Bayar</button>
        <button className="btn ghost full" onClick={() => onGo("cart")}>← Kembali ke keranjang</button>
      </aside>
    </div>
  );
}

export function DonePage({ orderId, onOpenShop, onGoHistory }) {
  return (
    <div className="card center">
      <div className="big-ico">🎉</div>
      <h1>Pesanan berhasil dicatat ♡</h1>
      <p>Nomor pesanan: <b>{orderId}</b></p>
      <div className="row wrap" style={{ justifyContent: "center" }}>
        <button className="btn" onClick={() => onOpenShop()}>Lanjut belanja</button>
        <button className="btn sage" onClick={onGoHistory}>Lihat riwayat</button>
      </div>
    </div>
  );
}

export function AccountPage({ user, wishlistCount = 0, ordersCount = 0, pendingEmail, onClearPendingEmail, onLogin, onRegister, onLogout, onGo, onOpenHistory }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    if (pendingEmail) {
      setMode("login");
      setEmail(pendingEmail);
      setPassword("");
      onClearPendingEmail?.();
    }
  }, [pendingEmail, onClearPendingEmail]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === "login") {
      await onLogin(email, password);
    } else {
      const ok = await onRegister(name, email, password);
      if (ok) {
        setMode("login");
        setPassword("");
        setName("");
      }
    }
  };

  if (user) {
    const initial = (user.name || "U").trim().charAt(0).toUpperCase();
    return (
      <section className="profile-stage">
        <div className="card profile-box">
          <div className="profile-top">
            <div className="profile-avatar" aria-hidden="true">{initial}</div>
            <div>
              <span className="pill">{user.role === "admin" ? "ADMIN" : "MEMBER"}</span>
              <h1>{user.name}</h1>
              <p className="muted">{user.email}</p>
            </div>
          </div>

          <div className="profile-stats">
            <div className="profile-stat">
              <b>{ordersCount}</b>
              <span className="muted">Pesanan</span>
            </div>
            <div className="profile-stat">
              <b>{wishlistCount}</b>
              <span className="muted">Wishlist</span>
            </div>
            <div className="profile-stat">
              <b>Aktif</b>
              <span className="muted">Status Akun</span>
            </div>
          </div>

          <div className="profile-info">
            <div className="row between">
              <span className="muted">Nama Lengkap</span>
              <b>{user.name}</b>
            </div>
            <div className="row between">
              <span className="muted">Alamat Email</span>
              <b>{user.email}</b>
            </div>
            <div className="row between">
              <span className="muted">Tipe Akun</span>
              <b>{user.role === "admin" ? "Administrator" : "Pembeli Terdaftar"}</b>
            </div>
          </div>

          <div className="row wrap profile-actions">
            <button className="btn" onClick={() => (onOpenHistory ? onOpenHistory() : onGo("cart"))}>Riwayat pesanan</button>
            <button className="btn ghost" onClick={() => onGo("wishlist")}>Wishlist</button>
            {user.role === "admin" && <button className="btn sage" onClick={() => onGo("admin")}>Panel admin</button>}
            <button className="btn ghost" onClick={onLogout}>Keluar</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-stage">
      <div className="card auth-box">
        <div className="auth-head">
          <span className="pill">PAPERIE ACCOUNT</span>
          <h1>{mode === "login" ? "Masuk ke akunmu" : "Buat akun baru"}</h1>
          <p className="muted">
            {mode === "login"
              ? "Masukkan kata sandi untuk masuk ke beranda PAPERIE."
              : "Daftar akun baru, lalu masuk kembali dengan kata sandimu."}
          </p>
        </div>

        <div className="tabs auth-tabs">
          <button type="button" className={`tab ${mode === "login" ? "on" : ""}`} onClick={() => { setMode("login"); setPassword(""); }}>Masuk</button>
          <button type="button" className={`tab ${mode === "register" ? "on" : ""}`} onClick={() => { setMode("register"); setPassword(""); }}>Daftar</button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <label className="field">Nama lengkap
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama kamu" required />
            </label>
          )}
          <label className="field">Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" required />
          </label>
          <label className="field">Kata sandi
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "login" ? "Masukkan kembali kata sandi" : "Minimal 6 karakter"}
              required
            />
          </label>
          <button className="btn lg full" type="submit">{mode === "login" ? "Masuk" : "Buat akun"}</button>
        </form>

        <p className="muted auth-note">
          Demo Admin: <code>admin@paperie.id</code> / <code>admin123</code> (hash SHA-256).
        </p>
      </div>
    </section>
  );
}

export function AdminPage({ user, products, orders, onAddProduct, onUpdateStock, onDeleteProduct, onUpdateOrderStatus, onGo }) {
  const [draft, setDraft] = useState({ name: "", price: "", cat: "Notebook", theme: "Pastel", stock: "10", img: "/images/notebook.png", desc: "" });

  if (!user || user.role !== "admin") {
    return (
      <div className="card center">
        <div className="big-ico">⛔</div>
        <h1>Akses khusus admin</h1>
        <p className="muted">Masuk menggunakan akun admin untuk mengelola produk dan status pesanan.</p>
        <button className="btn" onClick={() => onGo("account")}>Ke halaman masuk</button>
      </div>
    );
  }

  const handleAdd = (e) => {
    e.preventDefault();
    if (!draft.name.trim() || !Number(draft.price)) return;
    onAddProduct({
      name: draft.name.trim(),
      price: Number(draft.price),
      cat: draft.cat,
      theme: draft.theme,
      stock: Math.max(0, Number(draft.stock) || 0),
      img: draft.img.trim(),
      desc: draft.desc.trim() || "Produk stationery pilihan PAPERIE.",
    });
    setDraft({ name: "", price: "", cat: "Notebook", theme: "Pastel", stock: "10", img: "/images/notebook.png", desc: "" });
  };

  return (
    <div style={{ marginTop: 28 }}>
      <h1 className="ptitle" style={{ marginTop: 0 }}>Panel Admin • Produk & Status Pesanan</h1>

      <div className="cols">
        <form className="card" onSubmit={handleAdd}>
          <h3>Tambah Produk Baru</h3>
          <label className="field">Nama produk<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
          <div className="row wrap">
            <label className="field grow">Harga (Rp)<input type="number" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} /></label>
            <label className="field grow">Stok<input type="number" value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: e.target.value })} /></label>
          </div>
          <div className="row wrap">
            <label className="field grow">Kategori
              <select value={draft.cat} onChange={(e) => setDraft({ ...draft, cat: e.target.value })}>
                {CATS.filter((c) => c !== "All products").map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="field grow">Tema
              <select value={draft.theme} onChange={(e) => setDraft({ ...draft, theme: e.target.value })}>
                {THEMES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
          </div>
          <label className="field">Path gambar<input value={draft.img} onChange={(e) => setDraft({ ...draft, img: e.target.value })} /></label>
          <label className="field">Deskripsi<textarea rows="2" value={draft.desc} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} /></label>
          <button className="btn full" type="submit">+ Simpan produk</button>
        </form>

        <div className="list">
          <div className="card">
            <h3>Daftar Produk ({products.length})</h3>
            <div className="list">
              {products.map((p) => (
                <div className="row between wrap" key={p.id} style={{ borderBottom: "1px solid var(--line)", paddingBottom: 8 }}>
                  <div><b>{p.name}</b> <small className="muted">({rp(p.price)})</small></div>
                  <div className="row">
                    <label className="muted" style={{ fontSize: 12 }}>Stok:
                      <input type="number" min="0" style={{ width: 68, marginLeft: 6, padding: "4px 8px" }} value={p.stock} onChange={(e) => onUpdateStock(p.id, e.target.value)} />
                    </label>
                    <button className="btn sm ghost" onClick={() => onDeleteProduct(p.id)}>Hapus</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Status Pesanan ({orders.length})</h3>
            {orders.length === 0 ? <p className="muted">Belum ada pesanan masuk.</p> : (
              <div className="list">
                {orders.map((o) => (
                  <div className="row between wrap" key={o.id} style={{ borderBottom: "1px solid var(--line)", paddingBottom: 8 }}>
                    <div><b>{o.id}</b> • {o.name} <small className="muted">({rp(o.total)})</small></div>
                    <select value={o.status} onChange={(e) => onUpdateOrderStatus(o.id, e.target.value)}>
                      {ORDER_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}