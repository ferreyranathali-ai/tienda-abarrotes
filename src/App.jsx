import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, ShoppingBag, Leaf, Sparkles, Droplets, X, Minus, Plus, Trash2 } from 'lucide-react';
import ProductCard from './components/ProductCard.jsx';
import { getProducts } from './services/products.js';

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [storageWarning, setStorageWarning] = useState('');
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('carstore-cart') || '[]');
      if (!Array.isArray(saved)) return [];
      return saved.filter(item =>
        item && item.id != null && typeof item.name === 'string' &&
        item.price !== null && item.price !== '' &&
        Number.isFinite(Number(item.price)) && Number(item.price) >= 0 &&
        Number.isSafeInteger(Number(item.quantity)) && Number(item.quantity) > 0
      ).map(item => ({ ...item, price: Number(item.price), quantity: Number(item.quantity) }));
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const result = await getProducts();
        if (!active) return;
        if (!Array.isArray(result?.products)) {
          throw new Error(result?.error?.message || 'El catálogo recibido tiene un formato inválido.');
        }
        const validProducts = result.products.filter(product =>
          product && product.id != null && typeof product.name === 'string' &&
          product.price !== null && product.price !== '' &&
          Number.isFinite(Number(product.price)) && Number(product.price) >= 0
        ).map(product => ({
          ...product,
          price: Number(product.price),
          category: typeof product.category === 'string' && product.category.trim()
            ? product.category : 'Sin categoría',
          description: typeof product.description === 'string' ? product.description : '',
          unit: typeof product.unit === 'string' ? product.unit : 'pieza',
          image_url: typeof product.image_url === 'string' ? product.image_url : ''
        }));
        setProducts(validProducts);
        setDemo(Boolean(result.demo));
        setError(result.error?.message || (result.error ? String(result.error) : ''));
        if (validProducts.length !== result.products.length) {
          setError('Algunos productos tienen datos incompletos o precios inválidos.');
        }
      } catch (cause) {
        if (active) setError(cause?.message || 'Ocurrió un error al cargar los productos.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProducts();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('carstore-cart', JSON.stringify(cart));
      setStorageWarning('');
    } catch {
      setStorageWarning('El navegador no pudo guardar tu carrito. Puede perderse al recargar.');
    }
  }, [cart]);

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
        <a className="brand" href="#">
          <span className="brand-mark"><Leaf size={19} /></span>
          <span>CAR STORE<span className="brand-dot">.</span><small>BOTÁNICA & CUIDADO PERSONAL</small></span>
        </a>
        <nav className="desktop-nav">
          <a href="#catalogo">Catálogo</a>
          <a href="#nosotros">Fórmulas herbales</a>
          <a href="#entregas">Envíos</a>
        </nav>
        <button className="cart-trigger" onClick={() => setCartOpen(true)}>
          <ShoppingBag size={18} />
          <span>Mi bolsa</span>
          <b>{count}</b>
        </button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-line" /> CUIDADO HERBAL ARTESANAL</span>
            <h1>Bienestar puro,<br /><em>de la planta</em> a tu piel.</h1>
            <p>Jabones sólidos, shampoos botánicos y cremas hidratantes elaborados con extractos naturales para tu rutina diaria.</p>
            <a className="primary-link" href="#catalogo">Explorar colección <ArrowRight size={17} /></a>
            <div className="hero-note"><span className="note-dot" /> Ingredientes naturales · Libre de sulfatos</div>
          </div>

          <div className="hero-art">
            <div className="art-circle"></div>
            <div className="art-card art-card-one">
              <span>CAPILAR</span>
              <div className="produce-icon"><Leaf size={44} strokeWidth={1.5} /></div>
              <b>Romero & Ortiga</b>
            </div>
            <div className="art-card art-card-two">
              <div className="produce-icon"><Droplets size={38} strokeWidth={1.5} /></div>
              <span>HIDRATACIÓN</span>
              <b>Avena & Miel</b>
            </div>
            <div className="art-sticker">100%<br/>ORIGEN<br/><strong>HERBAL</strong></div>
            <div className="art-leaf"><Sparkles size={26} strokeWidth={1.5} /></div>
          </div>
        </section>

        <section className="benefits" id="entregas">
          <div><span>01</span><p><b>Fórmulas botánicas</b><small>Extractos herbales puros</small></p></div>
          <div><span>02</span><p><b>Cuidado integral</b><small>Cabello, rostro y cuerpo</small></p></div>
          <div><span>03</span><p><b>Envío a domicilio</b><small>Recibe directo en tu puerta</small></p></div>
        </section>

        <section className="catalog-section" id="catalogo">
          <div className="section-heading">
            <div>
              <span className="eyebrow">NUESTRO CATÁLOGO</span>
              <h2>Elige tu ritual natural.</h2>
              <p>Productos herbales seleccionados para nutrir tu cabello y cuidar tu piel.</p>
            </div>
            <div className="catalog-count">{products.length.toString().padStart(2, '0')} <span>productos</span></div>
          </div>

          <div className="catalog-tools">
            <div className="category-list">
              {categories.map(item => (
                <button key={item} className={category === item ? 'category-active' : ''} onClick={() => setCategory(item)}>
                  {item}
                </button>
              ))}
            </div>
            <label className="search-box">
              <Search size={17} />
              <input aria-label="Buscar productos" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar jabón, shampoo..." />
            </label>
          </div>

          {demo && <div className="notice">Estás viendo productos de demostración. Conecta Supabase para mostrar el inventario real de CAR STORE.</div>}
          {error && <div className="error-message" role="alert">{error}</div>}
          {loading ? <div className="loading-state">Cargando productos...</div> :
            filtered.length ? <div className="product-grid">{filtered.map(product => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}</div> :
            <div className="empty-state">No encontramos productos. Prueba con otra búsqueda o categoría.</div>}
        </section>

        <section className="bottom-banner" id="nosotros">
          <div>
            <span className="eyebrow">ESENCIA BOTÁNICA</span>
            <h2>Lo natural en equilibrio.<br/><em>Tu piel, revitalizada.</em></h2>
          </div>
          <span className="banner-symbol"><Leaf size={56} strokeWidth={1.2} /></span>
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#">
          <span className="brand-mark"><Leaf size={17} /></span>
          <span>CAR STORE<span className="brand-dot">.</span><small>BOTÁNICA & CUIDADO PERSONAL</small></span>
        </a>
        <p>Cuidado personal consciente con ingredientes herbales.</p>
        <small>© {new Date().getFullYear()} CAR STORE. Todos los derechos reservados.</small>
      </footer>

      {cartOpen && <div className="drawer-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setCartOpen(false); }}>
        <aside className="cart-drawer" aria-label="Bolsa de compras">
          {storageWarning && <p role="status">{storageWarning}</p>}
          <div className="drawer-heading">
            <div><span className="eyebrow">TU SELECCIÓN</span><h2>Mi bolsa <small>({count})</small></h2></div>
            <button className="icon-button" aria-label="Cerrar bolsa" onClick={() => setCartOpen(false)}><X /></button>
          </div>
          {!cart.length ? (
            <div className="cart-empty">
              <ShoppingBag size={34} />
              <b>Tu bolsa está vacía</b>
              <p>Agrega jabones, shampoos o cremas del catálogo para comenzar.</p>
              <button className="primary-link" onClick={() => setCartOpen(false)}>Ver productos</button>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cart.map(item => (
                  <div className="cart-item" key={item.id}>
                    <div className="cart-thumb">{item.image_url ? <img src={item.image_url} alt="" /> : <Leaf size={20} />}</div>
                    <div className="cart-item-info">
                      <b>{item.name}</b>
                      <small>{money.format(Number(item.price))} / {item.unit || 'pieza'}</small>
                      <div className="quantity-control">
                        <button onClick={() => changeQuantity(item.id, -1)}><Minus size={13}/></button>
                        <span>{item.quantity}</span>
                        <button onClick={() => changeQuantity(item.id, 1)}><Plus size={13}/></button>
                      </div>
                    </div>
                    <strong>{money.format(Number(item.price) * item.quantity)}</strong>
                    <button className="remove-item" onClick={() => setCart(current => current.filter(p => p.id !== item.id))} aria-label="Eliminar"><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
              <div className="cart-summary">
                <div><span>Subtotal</span><b>{money.format(total)}</b></div>
                <p>El costo de envío se calculará según tu ubicación y paquetería.</p>
                <button className="checkout-button" onClick={() => alert('La siguiente etapa será configurar dirección, paquetería y pago seguro.')}>Continuar con mi compra <ArrowRight size={17}/></button>
                <small>Los pagos en línea se habilitarán en la siguiente etapa.</small>
              </div>
            </>
          )}
        </aside>
      </div>}
    </div>
  );
}
