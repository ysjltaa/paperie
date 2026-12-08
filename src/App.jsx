import { useState, useMemo, useEffect, useCallback } from "react";
import "./App.css";
import { BASE, PAYS, FREE_SHIP, SHIP_FEE, hashPassword } from "./data/storeData";
import { Navbar, Footer } from "./components/SharedUI";
import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import DetailPage from "./pages/DetailPage";
import { WishlistPage, CartPage, OrderDetailPage, CheckoutPage, DonePage, AccountPage, AdminPage } from "./pages/AccountPages";

const parse = () => {
  const [page, arg] = location.hash.slice(1).split("/");
  return { page: page || "home", arg };
};

const usePersist = (key, init) => {
  const [v, setV] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? init; } catch { return init; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* abaikan */ }
  }, [key, v]);
  return [v, setV];
};

export default function App() {
  const [route, setRoute] = useState(parse);
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState(null);
  const [cat, setCat] = useState("All products");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("new");

  const [catalog, setCatalog] = usePersist("paperie_catalog", BASE);
  const [wishlist, setWishlist] = usePersist("paperie_wish", []);
  const [cart, setCart] = usePersist("paperie_cart", {});
  const [sold, setSold] = usePersist("paperie_sold", {});
  const [orders, setOrders] = usePersist("paperie_orders", []);
  const [reviews, setReviews] = usePersist("paperie_reviews", {});
  const [users, setUsers] = usePersist("paperie_users", []);
  const [session, setSession] = usePersist("paperie_session", null);

  const [pendingEmail, setPendingEmail] = useState("");
  const [cartTab, setCartTab] = useState("cart");
  const [toast, setToast] = useState("");
  const [qty, setQty] = useState(1);
  const [rv, setRv] = useState({ name: "", stars: 5, text: "" });
  const [form, setForm] = useState({ name: "", address: "", phone: "", pay: PAYS[0] });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const f = () => { setRoute(parse()); window.scrollTo(0, 0); setQty(1); };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);

  const { page, arg } = route;
  const go = (p, a) => {
    setMenu(false);
    const h = a ? `${p}/${a}` : p;
    if (location.hash.slice(1) === h) window.scrollTo(0, 0);
    else location.hash = h;
  };
  const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 2400); };
  const openShop = (c = "All products", t = null) => { setCat(c); setTheme(t); go("shop"); };
  const clearPendingEmail = useCallback(() => setPendingEmail(""), []);

  const products = useMemo(() => catalog.map((p) => {
    const rvs = reviews[p.id] || [];
    const n = p.reviews + rvs.length;
    const rating = n ? (p.rating * p.reviews + rvs.reduce((s, r) => s + r.stars, 0)) / n : 0;
    return { ...p, stock: Math.max(0, p.stock - (sold[p.id] || 0)), reviews: n, rating };
  }), [catalog, sold, reviews]);

  const byId = (id) => products.find((p) => p.id === +id);

  const list = useMemo(() => {
    const l = products.filter((p) =>
      (cat === "All products" || p.cat === cat) &&
      (!theme || p.theme === theme) &&
      p.name.toLowerCase().includes(query.toLowerCase())
    );
    if (sort === "low") return [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...l].sort((a, b) => b.price - a.price);
    if (sort === "rating") return [...l].sort((a, b) => b.rating - a.rating);
    return [...l].reverse();
  }, [products, cat, theme, query, sort]);

  const toggleWish = (id) => setWishlist((w) => w.includes(id) ? w.filter((x) => x !== id) : [...w, id]);

  const addToCart = (id, n = 1, silent = false) => {
    const p = byId(id);
    if (!p) return false;
    const q = (cart[id] || 0) + n;
    if (q > p.stock) {
      notify(`Stok tidak mencukupi (sisa ${p.stock}).`);
      return false;
    }
    setCart({ ...cart, [id]: q });
    if (!silent) notify(`${p.name} ditambahkan ke keranjang ♡`);
    return true;
  };

  const buyNow = (id, n = 1) => {
    const p = byId(id);
    if (!p || p.stock <= 0) return notify("Stok produk habis.");
    const currentQty = cart[id] || 0;
    const nextQty = Math.min(currentQty + n, p.stock);
    setCart({ ...cart, [id]: nextQty });
    go("checkout");
  };

  const changeQty = (id, d) => {
    const p = byId(id);
    if (!p) return;
    const q = (cart[id] || 0) + d;
    if (q > p.stock) return notify(`Stok tidak mencukupi (sisa ${p.stock}).`);
    const next = { ...cart };
    if (q <= 0) {
      delete next[id];
    } else {
      next[id] = q;
    }
    setCart(next);
  };

  const cartItems = Object.entries(cart).map(([id, q]) => ({ ...byId(id), qty: q })).filter((i) => i.id);
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIP ? 0 : SHIP_FEE;
  const total = subtotal + shipping;

  const goCheckout = () => cartItems.length === 0 ? notify("Keranjang kosong, tambahkan produk dulu.") : go("checkout");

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
    cartItems.forEach((i) => { s[i.id] = (s[i.id] || 0) + i.qty; });
    setSold(s);

    setOrders([{
      id: "PPR-" + String(orders.length + 1).padStart(3, "0"),
      date: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }),
      ownerEmail: session?.email || null,
      items: cartItems.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
      subtotal, shipping, total, status: "Diproses", ...form,
    }, ...orders]);
    setCart({});
    setForm({ name: session?.name || "", address: "", phone: "", pay: PAYS[0] });
    go("done");
  };

  const reorder = (o) => {
    const n = { ...cart };
    o.items.forEach((it) => { const p = byId(it.id); if (p && p.stock > 0) n[it.id] = Math.min((n[it.id] || 0) + it.qty, p.stock); });
    setCart(n);
    setCartTab("cart");
    notify("Produk ditambahkan ke keranjang ♡");
  };

  const submitReview = () => {
    if (!rv.name.trim() || !rv.text.trim()) return notify("Nama dan ulasan wajib diisi.");
    setReviews({ ...reviews, [arg]: [{ ...rv, date: new Date().toLocaleDateString("id-ID") }, ...(reviews[arg] || [])] });
    setRv({ name: "", stars: 5, text: "" });
    notify("Terima kasih atas ulasanmu ♡");
  };

  const handleRegister = async (name, email, password) => {
    if (!name.trim() || !email.trim() || password.length < 6) {
      notify("Isi nama, email, dan kata sandi min. 6 karakter.");
      return false;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email === cleanEmail) || cleanEmail === "admin@paperie.id") {
      notify("Email sudah terdaftar.");
      return false;
    }
    const passwordHash = await hashPassword(password);
    const newUser = { name: name.trim(), email: cleanEmail, passwordHash, role: "user" };
    setUsers([...users, newUser]);
    setPendingEmail(cleanEmail);
    setForm((prev) => ({ ...prev, name: newUser.name }));
    notify("Registrasi berhasil! Masukkan kembali kata sandimu untuk masuk.");
    return true;
  };

  const handleLogin = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === "admin@paperie.id" && password === "admin123") {
      setSession({ name: "Admin PAPERIE", email: cleanEmail, role: "admin" });
      go("admin");
      notify("Masuk sebagai Admin");
      return true;
    }
    const passwordHash = await hashPassword(password);
    const found = users.find((u) => u.email === cleanEmail && u.passwordHash === passwordHash);
    if (!found) {
      notify("Email atau kata sandi salah.");
      return false;
    }
    setSession({ name: found.name, email: found.email, role: found.role });
    setForm((prev) => ({ ...prev, name: found.name }));
    go("home");
    notify(`Selamat datang kembali, ${found.name}`);
    return true;
  };

  const handleLogout = () => {
    setSession(null);
    go("account");
    notify("Berhasil keluar");
  };

  const addProduct = (item) => {
    const nextId = catalog.reduce((m, x) => Math.max(m, x.id), 0) + 1;
    setCatalog([...catalog, { ...item, id: nextId, rating: 5, reviews: 0, tone: "pink" }]);
    notify("Produk baru ditambahkan");
  };

  const updateStock = (id, newStock) => {
    const num = Math.max(0, Number(newStock) || 0);
    setSold((prev) => ({ ...prev, [id]: 0 }));
    setCatalog((prev) => prev.map((p) => (p.id === id ? { ...p, stock: num } : p)));
  };

  const deleteProduct = (id) => {
    setCatalog((prev) => prev.filter((p) => p.id !== id));
    notify("Produk dihapus");
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    notify(`Status ${orderId} diubah menjadi ${status}`);
  };

  const sel = page === "detail" ? byId(arg) : null;
  const related = sel ? products.filter((p) => p.id !== sel.id && (p.cat === sel.cat || p.theme === sel.theme)).slice(0, 4) : [];
  const activeOrder = page === "order" ? orders.find((o) => o.id === arg) : null;
  const userOrdersCount = session
    ? (session.role === "admin" ? orders.length : orders.filter((o) => o.ownerEmail === session.email).length)
    : 0;
  const hideFooter = page === "account" || page === "admin";

  return (
    <div className="app">
      <Navbar
        page={page}
        cat={cat}
        menu={menu}
        setMenu={setMenu}
        query={query}
        setQuery={setQuery}
        wishlistCount={wishlist.length}
        cartCount={cartCount}
        user={session}
        onGo={go}
        onOpenShop={openShop}
        onOpenCart={() => { setCartTab("cart"); go("cart"); }}
        onLogout={handleLogout}
      />

      <main className="container">
        {page === "home" && (
          <HomePage products={products} wishlist={wishlist} onToggleWish={toggleWish} onAddCart={addToCart} onBuyNow={buyNow} onGo={go} onOpenShop={openShop} />
        )}
        {page === "shop" && (
          <ShopPage list={list} cat={cat} setCat={setCat} theme={theme} setTheme={setTheme} query={query} setQuery={setQuery} sort={sort} setSort={setSort} wishlist={wishlist} onToggleWish={toggleWish} onAddCart={addToCart} onBuyNow={buyNow} onGo={go} onOpenShop={openShop} />
        )}
        {page === "detail" && (
          <DetailPage sel={sel} related={related} reviews={reviews} rv={rv} setRv={setRv} qty={qty} setQty={setQty} wishlist={wishlist} onToggleWish={toggleWish} onAddCart={addToCart} onBuyNow={buyNow} onSubmitReview={submitReview} onGo={go} onOpenShop={openShop} />
        )}
        {page === "wishlist" && (
          <WishlistPage wishlist={wishlist} byId={byId} onToggleWish={toggleWish} onAddCart={addToCart} onBuyNow={buyNow} onGo={go} onOpenShop={openShop} />
        )}
        {page === "cart" && (
          <CartPage cartItems={cartItems} cartCount={cartCount} subtotal={subtotal} shipping={shipping} total={total} cartTab={cartTab} setCartTab={setCartTab} orders={orders} user={session} onChangeQty={changeQty} onGoCheckout={goCheckout} onReorder={reorder} onGo={go} onOpenShop={openShop} />
        )}
        {page === "order" && (
          <OrderDetailPage order={activeOrder} user={session} onGo={go} />
        )}
        {page === "checkout" && (
          <CheckoutPage form={form} setForm={setForm} errors={errors} cartItems={cartItems} shipping={shipping} total={total} onSubmitOrder={submitOrder} onGo={go} />
        )}
        {page === "done" && (
          <DonePage orderId={orders[0]?.id} onOpenShop={openShop} onGoHistory={() => { setCartTab("history"); go("cart"); }} />
        )}
        {page === "account" && (
          <AccountPage
            user={session}
            wishlistCount={wishlist.length}
            ordersCount={userOrdersCount}
            pendingEmail={pendingEmail}
            onClearPendingEmail={clearPendingEmail}
            onLogin={handleLogin}
            onRegister={handleRegister}
            onLogout={handleLogout}
            onGo={go}
            onOpenHistory={() => { setCartTab("history"); go("cart"); }}
          />
        )}
        {page === "admin" && (
          <AdminPage user={session} products={products} orders={orders} onAddProduct={addProduct} onUpdateStock={updateStock} onDeleteProduct={deleteProduct} onUpdateOrderStatus={updateOrderStatus} onGo={go} />
        )}
      </main>

      {toast && <div className="toast" role="status">{toast}</div>}
      {!hideFooter && <Footer onGo={go} onOpenShop={openShop} />}
    </div>
  );
}