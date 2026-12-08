import { THEMES } from "../data/storeData";
import { ProductCard } from "../components/SharedUI";

export default function HomePage({ products, wishlist, onToggleWish, onAddCart, onBuyNow, onGo, onOpenShop }) {
  return (
    <>
      <section className="hero">
        <div>
          <span className="pill">NEW COLLECTION</span>
          <h1>Make every page <span>a little happier ♡</span></h1>
          <p>Temukan teman baru untuk setiap ide kreatifmu: stationery, journaling, dan art goods pilihan.</p>
          <div className="row">
            <button className="btn lg" onClick={() => onOpenShop()}>Belanja sekarang</button>
            <button className="btn lg ghost" onClick={() => onOpenShop("Journaling")}>Lihat bundle</button>
          </div>
        </div>
        <div className="hero-art">{products[5]?.img && <img src={products[5].img} alt="Creative Bundle" />}</div>
      </section>

      <h2>Belanja berdasarkan tema</h2>
      <div className="themes">
        {THEMES.map((t, i) => (
          <button key={t} className={`theme ${["pink", "cream", "sage", "pink"][i]}`} onClick={() => onOpenShop("All products", t)}>{t}</button>
        ))}
      </div>

      <h2>Best sellers</h2>
      <div className="grid">
        {[...products].sort((a, b) => b.reviews - a.reviews).slice(0, 4).map((p) => (
          <ProductCard key={p.id} p={p} wishlist={wishlist} onToggleWish={onToggleWish} onAddCart={onAddCart} onBuyNow={onBuyNow} onGo={onGo} />
        ))}
      </div>

      <h2>New arrivals</h2>
      <div className="grid">
        {products.slice(-4).reverse().map((p) => (
          <ProductCard key={p.id} p={p} wishlist={wishlist} onToggleWish={onToggleWish} onAddCart={onAddCart} onBuyNow={onBuyNow} onGo={onGo} />
        ))}
      </div>
    </>
  );
}