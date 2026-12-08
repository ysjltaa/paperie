import { CATS, THEMES } from "../data/storeData";
import { ProductCard } from "../components/SharedUI";

export default function ShopPage({ list, cat, setCat, theme, setTheme, query, setQuery, sort, setSort, wishlist, onToggleWish, onAddCart, onBuyNow, onGo, onOpenShop }) {
  const isBundles = cat === "Journaling" && !theme && !query.trim();
  const hasFilter = cat !== "All products" || Boolean(theme) || Boolean(query.trim());

  return (
    <>
      <div className="row between wrap" style={{ marginTop: 28 }}>
        <div>
          <span className="pill">{isBundles ? "BUNDLES" : "SHOP"}</span>
          <h1 className="ptitle" style={{ marginTop: 4 }}>
          </h1>
        </div>
        {hasFilter && (
          <button className="btn sm ghost" onClick={() => { setQuery(""); onOpenShop(); }}>
            Reset semua filter
          </button>
        )}
      </div>

      <div className="toolbar">
        <div className="chips">
          {CATS.map((c) => <button key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Urutkan">
          <option value="new">Terbaru</option>
          <option value="low">Harga terendah</option>
          <option value="high">Harga tertinggi</option>
          <option value="rating">Rating tertinggi</option>
        </select>
      </div>

      <div className="chips">
        {THEMES.map((t) => <button key={t} className={`chip soft ${theme === t ? "on" : ""}`} onClick={() => setTheme(theme === t ? null : t)}>{t}</button>)}
      </div>

      <p className="muted">
        {list.length} produk ditemukan
        {cat !== "All products" ? ` • Kategori: ${cat}` : ""}
        {theme ? ` • Tema: ${theme}` : ""}
        {query ? ` • Pencarian: "${query}"` : ""}
      </p>

      {list.length === 0
        ? <div className="empty">Produk tidak ditemukan. <a onClick={() => { setQuery(""); onOpenShop(); }}>Reset filter</a></div>
        : <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} wishlist={wishlist} onToggleWish={onToggleWish} onAddCart={onAddCart} onBuyNow={onBuyNow} onGo={onGo} />)}</div>}
    </>
  );
}