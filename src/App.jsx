import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, ShoppingBasket, Leaf, Menu, X, Minus, Plus, Trash2 } from 'lucide-react';
import ProductCard from './components/ProductCard.jsx';
import { getProducts } from './services/products.js';
import { isSupabaseConfigured } from './lib/supabase.js';

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mercado-cart') || '[]'); } catch { return []; }
  });
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    getProducts().then(({ products, demo, error }) => {
      setProducts(products);
      setDemo(demo);
      setError(error?.message || '');
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => localStorage.setItem('mercado-cart', JSON.stringify(cart)), [cart]);

  const categories = useMemo(() => ['Todos', ...new Set(products.map(p => p.category))], [products]);
  const filtered = products.filter(p =>
    (category === 'Todos' || p.category === category) &&
    `${p.name} ${p.description || ''}`.toLowerCase().includes(search.toLowerCase())
  );
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  function addToCart(product) {
    setCart(current => {
      const found = current.find(item => item.id === product.id);
      return found
        ? current.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { ...product, quantity: 1 }];
    });
    setCartOpen(true);
  }
  function changeQuantity(id, delta) {
    setCart(current => current.map(item => item.id === id ? { ...item, quantity: item.quantity + delta } : item).filter(item => item.quantity > 0));
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><Leaf size={19} /></span><span>mercado<span className="brand-dot">.</span><small>ABARROTES A TU PUERTA</small></span></a>
        <nav className="desktop-nav"><a href="#catalogo">Catálogo</a><a href="#nosotros">Nuestra selección</a><a href="#entregas">Entregas</a></nav>
        <button className="cart-trigger" onClick={() => setCartOpen(true)}><ShoppingBasket size={18} /><span>Mi carrito</span><b>{count}</b></button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-line" /> LO ESENCIAL, MEJOR ELEGIDO</span>
            <h1>Lo bueno de<br /><em>cada día,</em> en tu puerta.</h1>
            <p>Encuentra tus productos favoritos, elige lo que necesitas y recibe tu compra en casa sin complicaciones.</p>
            <a className="primary-link" href="#catalogo">Explorar productos <ArrowRight size={17} /></a>
            <div className="hero-note"><span className="note-dot" /> Compra sencilla · Productos seleccionados</div>
          </div>
          <div className="hero-art">
            <div className="art-circle"></div>
            <div className="art-card art-card-one"><span>FRESCO</span><div className="produce produce-avocado">🥑</div><b>Selección diaria</b></div>
            <div className="art-card art-card-two"><div className="produce produce-orange">🍊</div><span>BUENA CALIDAD</span></div>
            <div className="art-sticker">DE LA<br/>TIENDA<br/><strong>A TU CASA</strong></div>
            <div className="art-leaf">✳</div>
          </div>
        </section>

        <section className="benefits" id="entregas">
          <div><span>01</span><p><b>Compra fácil</b><small>Todo en un solo lugar</small></p></div>
          <div><span>02</span><p><b>Buena selección</b><small>Lo que tu hogar necesita</small></p></div>
          <div><span>03</span><p><b>Entrega a domicilio</b><small>Envío mediante paquetería</small></p></div>
        </section>

        <section className="catalog-section" id="catalogo">
          <div className="section-heading"><div><span className="eyebrow">NUESTRO CATÁLOGO</span><h2>Compra lo que necesitas.</h2><p>Una selección práctica para tu despensa y tu mesa.</p></div><div className="catalog-count">{products.length.toString().padStart(2, '0')} <span>productos</span></div></div>
          <div className="catalog-tools">
            <div className="category-list">{categories.map(item => <button key={item} className={category === item ? 'category-active' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
            <label className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar productos..." /></label>
          </div>
          {demo && <div className="notice">Estás viendo productos de demostración. Conecta Supabase para mostrar tu catálogo real.</div>}
          {error && <div className="error-message">No se pudo cargar el catálogo: {error}</div>}
          {loading ? <div className="loading-state">Cargando productos...</div> :
            filtered.length ? <div className="product-grid">{filtered.map(product => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}</div> :
            <div className="empty-state">No encontramos productos. Prueba con otra búsqueda o categoría.</div>}
        </section>

        <section className="bottom-banner" id="nosotros"><div><span className="eyebrow">TU COMPRA, MÁS SIMPLE</span><h2>Tu despensa en orden.<br/><em>Tu tiempo, para ti.</em></h2></div><span className="banner-symbol">✳</span></section>
      </main>

      <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Leaf size={17} /></span><span>mercado<span className="brand-dot">.</span><small>ABARROTES A TU PUERTA</small></span></a><p>Una mejor forma de hacer tu compra diaria.</p><small>© {new Date().getFullYear()} Mercado. Todos los derechos reservados.</small></footer>

      {cartOpen && <div className="drawer-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setCartOpen(false); }}>
        <aside className="cart-drawer">
          <div className="drawer-heading"><div><span className="eyebrow">TU SELECCIÓN</span><h2>Mi carrito <small>({count})</small></h2></div><button className="icon-button" onClick={() => setCartOpen(false)}><X /></button></div>
          {!cart.length ? <div className="cart-empty"><ShoppingBasket size={34}/><b>Tu carrito está vacío</b><p>Agrega productos del catálogo para comenzar.</p><button className="primary-link" onClick={() => setCartOpen(false)}>Ver productos</button></div> :
            <>
              <div className="cart-items">{cart.map(item => <div className="cart-item" key={item.id}><div className="cart-thumb">{item.image_url ? <img src={item.image_url} alt="" /> : <ShoppingBasket />}</div><div className="cart-item-info"><b>{item.name}</b><small>{money.format(Number(item.price))} / {item.unit || 'pieza'}</small><div className="quantity-control"><button onClick={() => changeQuantity(item.id, -1)}><Minus size={13}/></button><span>{item.quantity}</span><button onClick={() => changeQuantity(item.id, 1)}><Plus size={13}/></button></div></div><strong>{money.format(Number(item.price) * item.quantity)}</strong><button className="remove-item" onClick={() => setCart(current => current.filter(p => p.id !== item.id))} aria-label="Eliminar"><Trash2 size={16}/></button></div>)}</div>
              <div className="cart-summary"><div><span>Subtotal</span><b>{money.format(total)}</b></div><p>El costo de envío se calculará según el destino y la paquetería disponible.</p><button className="checkout-button" onClick={() => alert('La siguiente etapa será configurar dirección, paquetería y pago seguro.')}>Continuar con mi compra <ArrowRight size={17}/></button><small>Los pagos se habilitarán en una siguiente etapa.</small></div>
            </>}
        </aside>
      </div>}
    </div>
  );
}
