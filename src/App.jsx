import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Search,
  ShoppingBag,
  Leaf,
  Sparkles,
  Droplets,
  X,
  Minus,
  Plus,
  Trash2,
  User,
  LogOut,
  CheckCircle2
} from 'lucide-react';
import ProductCard from './components/ProductCard.jsx';
import { getProducts } from './services/products.js';
import { supabase } from './lib/supabase.js';

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [activeTab, setActiveTab] = useState('inicio');
  const [storageWarning, setStorageWarning] = useState('');

  // Estado de cliente (registro / inicio de sesión)
  const [customer, setCustomer] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('carstore-customer') || 'null');
      return saved && typeof saved === 'object' && saved.email ? saved : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('carstore-customer') || 'null');
      const dismissed = sessionStorage.getItem('carstore-auth-dismissed') === '1';
      return !saved && !dismissed;
    } catch {
      return true;
    }
  });
  const [authMode, setAuthMode] = useState('register'); // 'register' | 'login'
  const [authForm, setAuthForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    email: '',
    password: ''
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authFeedback, setAuthFeedback] = useState({ type: '', text: '' });

  // Estado del carrito
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('carstore-cart') || '[]');
      if (!Array.isArray(saved)) return [];
      return saved
        .filter(
          item =>
            item &&
            item.id != null &&
            typeof item.name === 'string' &&
            item.price !== null &&
            item.price !== '' &&
            Number.isFinite(Number(item.price)) &&
            Number(item.price) >= 0 &&
            Number.isSafeInteger(Number(item.quantity)) &&
            Number(item.quantity) > 0
        )
        .map(item => ({ ...item, price: Number(item.price), quantity: Number(item.quantity) }));
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState('');

  // Sincronizar sesión si Supabase Auth está disponible
  useEffect(() => {
    if (!supabase?.auth) return;
    supabase.auth.getSession().then(({ data }) => {
      const u = data?.session?.user;
      if (u?.email) {
        const meta = u.user_metadata || {};
        const profile = {
          id: u.id,
          email: u.email,
          fullName: meta.full_name || customer?.fullName || u.email.split('@')[0],
          phone: meta.phone || customer?.phone || '',
          address: meta.address || customer?.address || ''
        };
        setCustomer(profile);
        localStorage.setItem('carstore-customer', JSON.stringify(profile));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const result = await getProducts();
        if (!active) return;
        if (!Array.isArray(result?.products)) {
          throw new Error(result?.error?.message || 'El catálogo recibido tiene un formato inválido.');
        }
        const validProducts = result.products
          .filter(
            product =>
              product &&
              product.id != null &&
              typeof product.name === 'string' &&
              product.price !== null &&
              product.price !== '' &&
              Number.isFinite(Number(product.price)) &&
              Number(product.price) >= 0
          )
          .map(product => ({
            ...product,
            price: Number(product.price),
            category:
              typeof product.category === 'string' && product.category.trim()
                ? product.category
                : 'Sin categoría',
            description:
              typeof product.description === 'string' && product.description.trim()
                ? product.description
                : 'Cuida tu cuerpo',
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
    return () => {
      active = false;
    };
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
  const filtered = products.filter(
    p =>
      (category === 'Todos' || p.category === category) &&
      `${p.name} ${p.description || ''}`.toLowerCase().includes(search.toLowerCase())
  );
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  function goToTab(tab) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeAuthModal() {
    setAuthModalOpen(false);
    setAuthFeedback({ type: '', text: '' });
    try {
      sessionStorage.setItem('carstore-auth-dismissed', '1');
    } catch {}
  }

  function openAuthModal(mode = 'register') {
    setAuthMode(mode);
    setAuthFeedback({ type: '', text: '' });
    setAuthModalOpen(true);
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthFeedback({ type: '', text: '' });

    const email = authForm.email.trim().toLowerCase();
    const password = authForm.password.trim();
    const fullName = authForm.fullName.trim();
    const phone = authForm.phone.trim();
    const address = authForm.address.trim();

    if (!email || !password) {
      setAuthFeedback({ type: 'error', text: 'Ingresa tu correo y una contraseña.' });
      return;
    }
    if (password.length < 6) {
      setAuthFeedback({ type: 'error', text: 'La contraseña debe tener al menos 6 caracteres.' });
      return;
    }
    if (authMode === 'register' && (!fullName || !phone)) {
      setAuthFeedback({ type: 'error', text: 'Completa tu nombre y teléfono para registrarte.' });
      return;
    }

    setAuthLoading(true);
    try {
      if (supabase?.auth) {
        if (authMode === 'register') {
          const { data, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { full_name: fullName, phone, address }
            }
          });
          if (signUpError) throw signUpError;

          const profile = {
            id: data?.user?.id || email,
            email,
            fullName,
            phone,
            address
          };
          setCustomer(profile);
          localStorage.setItem('carstore-customer', JSON.stringify(profile));
          setAuthModalOpen(false);
          return;
        } else {
          const { data, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password
          });
          if (signInError) throw signInError;

          const meta = data?.user?.user_metadata || {};
          const profile = {
            id: data?.user?.id || email,
            email,
            fullName: meta.full_name || email.split('@')[0],
            phone: meta.phone || '',
            address: meta.address || ''
          };
          setCustomer(profile);
          localStorage.setItem('carstore-customer', JSON.stringify(profile));
          setAuthModalOpen(false);
          return;
        }
      }

      // Respaldo local si Supabase Auth aún no está activo
      const profile = {
        id: email,
        email,
        fullName: fullName || email.split('@')[0],
        phone,
        address
      };
      setCustomer(profile);
      localStorage.setItem('carstore-customer', JSON.stringify(profile));
      setAuthModalOpen(false);
    } catch (err) {
      const msg = err?.message || 'No se pudo completar el registro. Intenta de nuevo.';
      setAuthFeedback({
        type: 'error',
        text: msg.includes('Invalid login credentials')
          ? 'Correo o contraseña incorrectos.'
          : msg.includes('User already registered')
            ? 'Este correo ya está registrado. Inicia sesión.'
            : msg
      });
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    try {
      if (supabase?.auth) await supabase.auth.signOut();
    } catch {}
    setCustomer(null);
    localStorage.removeItem('carstore-customer');
  }

  function addToCart(product) {
    setOrderSuccess('');
    setCart(current => {
      const found = current.find(item => item.id === product.id);
      return found
        ? current.map(item => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
        : [...current, { ...product, quantity: 1 }];
    });
    setCartOpen(true);
  }

  function changeQuantity(id, delta) {
    setCart(current =>
      current
        .map(item => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter(item => item.quantity > 0)
    );
  }

  function handleCheckout() {
    if (!customer) {
      setCartOpen(false);
      openAuthModal('register');
      return;
    }
    setOrderSuccess(
      `¡Gracias, ${customer.fullName}! Registramos tu pedido por ${money.format(total)}. Nos comunicaremos al ${customer.phone || customer.email} para coordinar tu envío.`
    );
    setCart([]);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand"
          href="#inicio"
          onClick={e => {
            e.preventDefault();
            goToTab('inicio');
          }}
        >
          <span className="brand-mark">
            {/* Cuando subas tu logo en public/logo.png, descomenta la siguiente línea y borra <Leaf /> */}
            {/* <img src="/logo.png" alt="Logo CAR STORE" className="brand-logo-img" /> */}
            <Leaf size={19} />
          </span>
          <span>
            CAR STORE<span className="brand-dot">.</span>
            <small>BOTÁNICA & CUIDADO PERSONAL</small>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Navegación principal">
          <button
            type="button"
            className={activeTab === 'inicio' ? 'nav-tab active-tab' : 'nav-tab'}
            onClick={() => goToTab('inicio')}
          >
            Inicio
          </button>
          <button
            type="button"
            className={activeTab === 'catalogo' ? 'nav-tab active-tab' : 'nav-tab'}
            onClick={() => goToTab('catalogo')}
          >
            Catálogo
          </button>
          <button
            type="button"
            className={activeTab === 'procesos' ? 'nav-tab active-tab' : 'nav-tab'}
            onClick={() => goToTab('procesos')}
          >
            Procesos
          </button>
          <button
            type="button"
            className={activeTab === 'envios' ? 'nav-tab active-tab' : 'nav-tab'}
            onClick={() => goToTab('envios')}
          >
            Envíos
          </button>
        </nav>

        <div className="topbar-actions">
          {customer ? (
            <div className="user-pill">
              <User size={15} />
              <span>Hola, {customer.fullName.split(' ')[0]}</span>
              <button
                type="button"
                className="logout-mini"
                onClick={handleLogout}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button type="button" className="account-trigger" onClick={() => openAuthModal('register')}>
              <User size={16} />
              <span>Registrarme</span>
            </button>
          )}

          <button type="button" className="cart-trigger" onClick={() => setCartOpen(true)}>
            <ShoppingBag size={18} />
            <span>Mi bolsa</span>
            <b>{count}</b>
          </button>
        </div>
      </header>

      <main>
        {activeTab === 'inicio' && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow">
                  <span className="eyebrow-line" /> CUIDADO HERBAL ARTESANAL
                </span>
                <h1>
                  Bienestar puro,
                  <br />
                  <em>de la planta</em> a tu piel.
                </h1>
                <p>
                  Jabones sólidos, shampoos botánicos y cremas hidratantes elaborados con extractos
                  naturales para tu rutina diaria.
                </p>
                <div className="hero-actions">
                  <button type="button" className="primary-link" onClick={() => goToTab('catalogo')}>
                    Comprar ahora <ArrowRight size={17} />
                  </button>
                  <button type="button" className="secondary-link" onClick={() => goToTab('procesos')}>
                    Procesos de elaboración
                  </button>
                </div>
                <div className="hero-note">
                  <span className="note-dot" /> Ingredientes naturales · Libre de sulfatos
                </div>
              </div>

              <div className="hero-art">
                <div className="art-circle"></div>
                <div className="art-card art-card-one">
                  <span>CAPILAR</span>
                  <div className="produce-icon">
                    <Leaf size={44} strokeWidth={1.5} />
                  </div>
                  <b>Romero & Ortiga</b>
                </div>
                <div className="art-card art-card-two">
                  <div className="produce-icon">
                    <Droplets size={38} strokeWidth={1.5} />
                  </div>
                  <span>RITUAL DIARIO</span>
                  <b>Cuida tu cuerpo</b>
                </div>
                <div className="art-sticker">
                  100%
                  <br />
                  ORIGEN
                  <br />
                  <strong>HERBAL</strong>
                </div>
                <div className="art-leaf">
                  <Sparkles size={26} strokeWidth={1.5} />
                </div>
              </div>
            </section>

            <section className="bottom-banner">
              <div>
                <span className="eyebrow">ELABORACIÓN BOTÁNICA</span>
                <h2>
                  Conoce nuestros procesos de elaboración
                  <br />
                  <em>y cada detalle detrás de tu fórmula.</em>
                </h2>
                <button
                  type="button"
                  className="primary-link banner-cta"
                  onClick={() => goToTab('procesos')}
                >
                  Ver procesos de elaboración <ArrowRight size={17} />
                </button>
              </div>
              <span className="banner-symbol">
                <Leaf size={56} strokeWidth={1.2} />
              </span>
            </section>
          </>
        )}

        {activeTab === 'catalogo' && (
          <section className="catalog-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">NUESTRO CATÁLOGO</span>
                <h2>Elige tu ritual natural.</h2>
                <p>Productos herbales seleccionados para nutrir tu cabello y cuidar tu piel.</p>
              </div>
              <div className="catalog-count">
                {products.length.toString().padStart(2, '0')} <span>productos</span>
              </div>
            </div>

            <div className="catalog-tools">
              <div className="category-list">
                {categories.map(item => (
                  <button
                    type="button"
                    key={item}
                    className={category === item ? 'category-active' : ''}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <label className="search-box">
                <Search size={17} />
                <input
                  aria-label="Buscar productos"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Buscar jabón, shampoo..."
                />
              </label>
            </div>

            {demo && (
              <div className="notice">
                Estás viendo productos de demostración. Conecta Supabase para mostrar el inventario real
                de CAR STORE.
              </div>
            )}
            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}
            {loading ? (
              <div className="loading-state">Cargando productos...</div>
            ) : filtered.length ? (
              <div className="product-grid">
                {filtered.map(product => (
                  <ProductCard key={product.id} product={product} onAdd={addToCart} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                No encontramos productos. Prueba con otra búsqueda o categoría.
              </div>
            )}
          </section>
        )}

        {activeTab === 'procesos' && (
          <section className="story-section">
            <div className="story-hero-box">
              <span className="eyebrow">
                <span className="eyebrow-line" /> PROCESOS DE ELABORACIÓN
              </span>
              <h2>
                Cómo elaboramos nuestros productos
                <br />
                <em>paso a paso.</em>
              </h2>
              <p className="draft-note">
                [Espacio reservado para tu descripción: aquí redactarás mañana la historia y el
                detalle exacto de cómo se hacen los procesos de elaboración de CAR STORE.]
              </p>
            </div>

            <div className="bottom-banner story-cta-box">
              <div>
                <span className="eyebrow">TIENDA EN LÍNEA</span>
                <h2>
                  ¿Listo para elegir tu producto?
                  <br />
                  <em>Explora el catálogo disponible.</em>
                </h2>
                <button
                  type="button"
                  className="primary-link banner-cta"
                  onClick={() => goToTab('catalogo')}
                >
                  Ir al catálogo <ArrowRight size={17} />
                </button>
              </div>
              <span className="banner-symbol">
                <Leaf size={56} strokeWidth={1.2} />
              </span>
            </div>
          </section>
        )}

        {activeTab === 'envios' && (
          <section className="story-section">
            <div className="story-hero-box">
              <span className="eyebrow">
                <span className="eyebrow-line" /> ENVÍOS Y ENTREGAS
              </span>
              <h2>
                Recibe tus productos de CAR STORE
                <br />
                <em>directo en tu puerta.</em>
              </h2>
              <p>
                Preparamos cada pedido con cuidado para proteger la integridad de tus fórmulas
                herbales durante el trayecto.
              </p>
              <button
                type="button"
                className="primary-link banner-cta"
                onClick={() => goToTab('catalogo')}
              >
                Ver catálogo <ArrowRight size={17} />
              </button>
            </div>
          </section>
        )}
      </main>

      <footer>
        <a
          className="brand footer-brand"
          href="#inicio"
          onClick={e => {
            e.preventDefault();
            goToTab('inicio');
          }}
        >
          <span className="brand-mark">
            <Leaf size={17} />
          </span>
          <span>
            CAR STORE<span className="brand-dot">.</span>
            <small>BOTÁNICA & CUIDADO PERSONAL</small>
          </span>
        </a>
        <p>Cuidado personal consciente con ingredientes herbales.</p>
        <small>© {new Date().getFullYear()} CAR STORE. Todos los derechos reservados.</small>
      </footer>

      {/* Modal de Registro / Inicio de Sesión al iniciar o al comprar */}
      {authModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) closeAuthModal();
          }}
        >
          <div className="auth-modal" role="dialog" aria-modal="true" aria-label="Registro de cliente">
            <div className="auth-header">
              <div>
                <span className="eyebrow">BIENVENIDO A CAR STORE</span>
                <h2>{authMode === 'register' ? 'Crea tu cuenta para comprar' : 'Inicia sesión'}</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar ventana"
                onClick={closeAuthModal}
              >
                <X />
              </button>
            </div>

            <div className="auth-tabs">
              <button
                type="button"
                className={authMode === 'register' ? 'auth-tab active' : 'auth-tab'}
                onClick={() => {
                  setAuthMode('register');
                  setAuthFeedback({ type: '', text: '' });
                }}
              >
                Registrarme
              </button>
              <button
                type="button"
                className={authMode === 'login' ? 'auth-tab active' : 'auth-tab'}
                onClick={() => {
                  setAuthMode('login');
                  setAuthFeedback({ type: '', text: '' });
                }}
              >
                Ya tengo cuenta
              </button>
            </div>

            <form className="auth-form" onSubmit={handleAuthSubmit}>
              {authMode === 'register' && (
                <>
                  <label>
                    Nombre completo *
                    <input
                      type="text"
                      required
                      placeholder="Ej. María López"
                      value={authForm.fullName}
                      onChange={e => setAuthForm({ ...authForm, fullName: e.target.value })}
                    />
                  </label>
                  <label>
                    Teléfono / WhatsApp *
                    <input
                      type="tel"
                      required
                      placeholder="Ej. 443 123 4567"
                      value={authForm.phone}
                      onChange={e => setAuthForm({ ...authForm, phone: e.target.value })}
                    />
                  </label>
                  <label>
                    Dirección de entrega (opcional)
                    <input
                      type="text"
                      placeholder="Calle, número, colonia y ciudad"
                      value={authForm.address}
                      onChange={e => setAuthForm({ ...authForm, address: e.target.value })}
                    />
                  </label>
                </>
              )}

              <label>
                Correo electrónico *
                <input
                  type="email"
                  required
                  placeholder="tu@correo.com"
                  value={authForm.email}
                  onChange={e => setAuthForm({ ...authForm, email: e.target.value })}
                />
              </label>

              <label>
                Contraseña *
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Mínimo 6 caracteres"
                  value={authForm.password}
                  onChange={e => setAuthForm({ ...authForm, password: e.target.value })}
                />
              </label>

              {authFeedback.text && (
                <div className={authFeedback.type === 'error' ? 'error-message' : 'notice'}>
                  {authFeedback.text}
                </div>
              )}

              <button type="submit" className="checkout-button" disabled={authLoading}>
                {authLoading
                  ? 'Procesando...'
                  : authMode === 'register'
                    ? 'Registrarme y empezar a comprar'
                    : 'Entrar a mi cuenta'}
                <ArrowRight size={17} />
              </button>

              <button type="button" className="skip-auth-button" onClick={closeAuthModal}>
                Explorar primero sin registrarme
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Carrito lateral */}
      {cartOpen && (
        <div
          className="drawer-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <aside className="cart-drawer" aria-label="Bolsa de compras">
            {storageWarning && <p role="status">{storageWarning}</p>}
            <div className="drawer-heading">
              <div>
                <span className="eyebrow">TU SELECCIÓN</span>
                <h2>
                  Mi bolsa <small>({count})</small>
                </h2>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar bolsa"
                onClick={() => setCartOpen(false)}
              >
                <X />
              </button>
            </div>

            {orderSuccess && (
              <div className="order-success-box">
                <CheckCircle2 size={24} />
                <p>{orderSuccess}</p>
              </div>
            )}

            {!cart.length ? (
              <div className="cart-empty">
                <ShoppingBag size={34} />
                <b>Tu bolsa está vacía</b>
                <p>Agrega jabones, shampoos o cremas del catálogo para comenzar.</p>
                <button
                  type="button"
                  className="primary-link"
                  onClick={() => {
                    setCartOpen(false);
                    goToTab('catalogo');
                  }}
                >
                  Ver productos
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map(item => (
                    <div className="cart-item" key={item.id}>
                      <div className="cart-thumb">
                        {item.image_url ? <img src={item.image_url} alt="" /> : <Leaf size={20} />}
                      </div>
                      <div className="cart-item-info">
                        <b>{item.name}</b>
                        <small>
                          {money.format(Number(item.price))} / {item.unit || 'pieza'}
                        </small>
                        <div className="quantity-control">
                          <button type="button" onClick={() => changeQuantity(item.id, -1)}>
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button type="button" onClick={() => changeQuantity(item.id, 1)}>
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                      <strong>{money.format(Number(item.price) * item.quantity)}</strong>
                      <button
                        type="button"
                        className="remove-item"
                        onClick={() => setCart(current => current.filter(p => p.id !== item.id))}
                        aria-label="Eliminar"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  {customer ? (
                    <div className="customer-badge">
                      Comprando como: <b>{customer.fullName}</b>
                    </div>
                  ) : (
                    <div className="customer-badge">
                      Necesitas registrarte o iniciar sesión para finalizar tu compra.
                    </div>
                  )}
                  <div>
                    <span>Subtotal</span>
                    <b>{money.format(total)}</b>
                  </div>
                  <p>El costo de envío se calculará según tu ubicación y paquetería.</p>
                  <button type="button" className="checkout-button" onClick={handleCheckout}>
                    {customer ? 'Confirmar mi pedido' : 'Registrarme para comprar'}
                    <ArrowRight size={17} />
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}