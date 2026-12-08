import { rp } from "../data/storeData";
import { ProductCard, Stars } from "../components/SharedUI";

export default function DetailPage({ sel, related, reviews, rv, setRv, qty, setQty, wishlist, onToggleWish, onAddCart, onBuyNow, onSubmitReview, onGo, onOpenShop }) {
  if (!sel) {
    return (
      <div className="empty">
        Produk tidak ditemukan. <a onClick={() => onOpenShop()}>Kembali ke toko</a>
      </div>
    );
  }

  return (
    <>
      <p className="crumb">
        <a onClick={() => onGo("home")}>Home</a> / <a onClick={() => onOpenShop(sel.cat)}>{sel.cat}</a> / {sel.name}
      </p>

      <div className="detail">
        <div className={`gallery ${sel.tone}`}>{sel.img ? <img src={sel.img} alt={sel.name} /> : <span className="ph">{sel.name}</span>}</div>
        <div className="info card">
          <span className="pill">{sel.theme}</span>
          <h1>{sel.name}</h1>
          <div className="rate"><Stars v={sel.rating} /> <b>{sel.rating.toFixed(1)}/5</b> <span className="muted">• {sel.reviews} ulasan</span></div>
          <div className="price big">{rp(sel.price)}</div>
          <p>{sel.desc}</p>
          <p className={sel.stock <= 5 ? "warn" : "muted"}>{sel.stock === 0 ? "Stok habis" : `Stok tersedia: ${sel.stock}`}</p>
          <div className="row wrap">
            <div className="qty">
              <button aria-label="Kurangi" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span>{qty}</span>
              <button aria-label="Tambah" onClick={() => setQty(Math.min(sel.stock || 1, qty + 1))}>+</button>
            </div>
            <button className="btn lg ghost" disabled={sel.stock === 0} onClick={() => onAddCart(sel.id, qty)}>+ Keranjang</button>
            <button className="btn lg" disabled={sel.stock === 0} onClick={() => onBuyNow(sel.id, qty)}>Beli sekarang</button>
            <button className="btn ghost lg" onClick={() => onToggleWish(sel.id)}>{wishlist.includes(sel.id) ? "♥ Di wishlist" : "♡ Wishlist"}</button>
          </div>
          {sel.id !== 6 && (
            <div className="bundle">
              <b>Stationery Bundle</b>
              <p>Notebook, sticker pack, dan washi tape. Mulai Rp65.000.</p>
              <button className="btn white" onClick={() => onGo("detail", 6)}>Lihat bundle</button>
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
            {[5, 4, 3, 2, 1].map((s) => <option key={s} value={s}>{"★".repeat(s)} ({s})</option>)}
          </select>
          <textarea rows="3" placeholder="Ceritakan pengalamanmu..." value={rv.text} onChange={(e) => setRv({ ...rv, text: e.target.value })} />
          <button className="btn" onClick={onSubmitReview}>Kirim ulasan</button>
        </div>
        <div className="list">
          {(reviews[sel.id] || []).length === 0 && <p className="muted">Belum ada ulasan baru. Jadilah yang pertama!</p>}
          {(reviews[sel.id] || []).map((r, i) => (
            <div className="card" key={i}><div className="row between"><b>{r.name}</b><small className="muted">{r.date}</small></div><Stars v={r.stars} /><p>{r.text}</p></div>
          ))}
        </div>
      </div>

      {related.length > 0 && (
        <>
          <h2>Produk terkait</h2>
          <div className="grid">{related.map((p) => <ProductCard key={p.id} p={p} wishlist={wishlist} onToggleWish={onToggleWish} onAddCart={onAddCart} onBuyNow={onBuyNow} onGo={onGo} />)}</div>
        </>
      )}
    </>
  );
}