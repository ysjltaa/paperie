import { rp } from "../data/storeData";

export const Stars = ({ v }) => (
  <span className="stars">
    {"★".repeat(Math.round(v))}
    {"☆".repeat(5 - Math.round(v))}
  </span>
);

export function ProductCard({ p, wishlist, onToggleWish, onAddCart, onBuyNow, onGo }) {
  return (
    <article className="pcard">
      <div className={`thumb ${p.tone}`} onClick={() => onGo("detail", p.id)}>
        {p.img ? <img src={p.img} alt={p.name} loading="lazy" /> : <span className="ph">{p.cat}</span>}
        {p.stock === 0 ? <span className="badge out">Habis</span> : p.stock <= 5 && <span className="badge">Sisa {p.stock}</span>}
        <button className={`heart ${wishlist.includes(p.id) ? "on" : ""}`} aria-label="Wishlist" onClick={(e) => { e.stopPropagation(); onToggleWish(p.id); }}>
          {wishlist.includes(p.id) ? "♥" : "♡"}
        </button>
      </div>
      <div className="pbody">
        <small className="muted">{p.cat}</small>
        <h3 onClick={() => onGo("detail", p.id)}>{p.name}</h3>
        <div className="rate"><Stars v={p.rating} /> <small>{p.rating.toFixed(1)} ({p.reviews})</small></div>
        <b className="price">{rp(p.price)}</b>
        <div className="prow actions">
          <button className="btn sm ghost" disabled={p.stock === 0} onClick={() => onAddCart(p.id)}>+ Keranjang</button>
          <button className="btn sm" disabled={p.stock === 0} onClick={() => onBuyNow(p.id)}>Beli</button>
        </div>
      </div>
    </article>
  );
}

export function Navbar({ page, cat, menu, setMenu, query, setQuery, wishlistCount, cartCount, user, onGo, onOpenShop, onOpenCart, onLogout }) {
  const isAdminView = page === "admin";

  return (
    <header className="header">
      <div className="container hdr">
        <div className="logo" onClick={() => onGo(isAdminView ? "admin" : "home")}>PAPERIE</div>

        {isAdminView ? (
          <nav className={`nav ${menu ? "open" : ""}`}>
            <a className="active" onClick={() => onGo("admin")}>Produk & Status Pesanan</a>
          </nav>
        ) : (
          <>
            <nav className={`nav ${menu ? "open" : ""}`}>
              <a className={page === "home" ? "active" : ""} onClick={() => onGo("home")}>Home</a>
              <a className={page === "shop" && cat === "All products" ? "active" : ""} onClick={() => onOpenShop()}>Shop</a>
              <a className={page === "shop" && cat === "Journaling" ? "active" : ""} onClick={() => onOpenShop("Journaling")}>Bundles</a>
              <a className={page === "wishlist" ? "active" : ""} onClick={() => onGo("wishlist")}>Wishlist</a>
              {user?.role === "admin" && (
                <a className={page === "admin" ? "active" : ""} onClick={() => onGo("admin")}>Admin</a>
              )}
            </nav>
            <input
              className="search"
              placeholder="Cari stationery..."
              aria-label="Cari produk"
              value={query}
              onChange={(e) => { setQuery(e.target.value); if (page !== "shop") onGo("shop"); }}
            />
          </>
        )}

        <div className="icons">
          {isAdminView ? (
            <button className="btn sm ghost" onClick={onLogout}>Keluar</button>
          ) : (
            <>
              <button className="btn sm ghost" onClick={() => onGo("account")}>
                {user ? user.name.split(" ")[0] : "Masuk"}
              </button>
              <button className="icon" aria-label="Wishlist" onClick={() => onGo("wishlist")}>♡{wishlistCount > 0 && <i>{wishlistCount}</i>}</button>
              <button className="icon" aria-label="Keranjang" onClick={onOpenCart}>🛒{cartCount > 0 && <i>{cartCount}</i>}</button>
            </>
          )}
          <button className="icon burger" aria-label="Menu" onClick={() => setMenu(!menu)}>{menu ? "✕" : "☰"}</button>
        </div>
      </div>
    </header>
  );
}

export function Footer({ onGo, onOpenShop }) {
  return (
    <footer className="footer">
      <div className="container fgrid">
        <div><div className="logo">PAPERIE</div><p>Stationery & Art Shop untuk journaling dan berkarya.</p></div>
        <div>
          <b>Belanja & Akun</b>
          <a onClick={() => onOpenShop()}>Semua produk</a>
          <a onClick={() => onOpenShop("Journaling")}>Bundle</a>
          <a onClick={() => onGo("wishlist")}>Wishlist</a>
        </div>
        <div>
          <b>Informasi</b>
          <span>hello@paperie.id</span>
        </div>
      </div>
      <div className="copy">© {new Date().getFullYear()} PAPERIE • stationery & art shop</div>
    </footer>
  );
}