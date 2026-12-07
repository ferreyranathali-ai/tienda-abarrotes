import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Search,
  ShoppingBag,
  Leaf,
  Sparkles,
  X,
  Minus,
  Plus,
  Trash2,
  User,
  LogOut,
  CheckCircle2,
  FlaskConical,
  ShieldCheck,
  Sprout,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import ProductCard from './components/ProductCard.jsx';
import { getProducts } from './services/products.js';
import { supabase } from './lib/supabase.js';

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

const STUDENTS_HERO_IMAGE = '/estudiantes-procesos.jpg';
const TOP_LOGO_IMAGE = '/logo-car-store.png';

const TECHNICAL_PROCESSES = [
  {
    code: 'FÓRMULA 01 · DERMOLIMPIADOR',
    title: 'Jabón Botánico para Salpullido y Piel Sensible',
    benefit: 'Calma, limpia suavemente y equilibra pieles reactivas sin resecar.',
    keyActives: ['Ortiga', 'Manzanilla', 'Caléndula', 'Aceite de oliva y almendras'],
    ingredients:
      'Ralladura de jabón blanco neutro (400 g), ortiga (20–30 g), manzanilla (20–50 g), caléndula (20–50 g), aceite de oliva (1 cda), glicerina vegetal (1 cda), aceite de almendras dulces (1 cda) y decocción herbal (¼ L).',
    procedure: [
      'Decocción extractiva: Se hierven en ¼ L de agua las partes flexibles de ortiga, manzanilla y caléndula para liberar sus metabolitos hidrosolubles.',
      'Integración de fase base: Se incorpora la ralladura del jabón al cocimiento caliente junto con la glicerina, el aceite de oliva y el aceite de almendras dulces.',
      'Homogeneización térmica: Se lleva a fuente de calor con agitación constante hasta obtener una pasta suave y uniforme, finalizando con el vertido en moldes para su curado.'
    ]
  },
  {
    code: 'FÓRMULA 02 · CIRCULATORIO Y TONIFICANTE',
    title: 'Jabón Auxiliar para Úlceras Varicosas y Regeneración Cutánea',
    benefit: 'Acompaña la recuperación cutánea con acción tonificante, fresca y reparadora.',
    keyActives: ['Caléndula', 'Sábila', 'Romero', 'Hojas de aguacate'],
    ingredients:
      'Jabón base neutro, caléndula (20–30 g), sábila (1 penca fresca), manzanilla (20–50 g), hojas de aguacate (10–15 hojas), acículas de romero (10–20 g), aceite de almendras (1 cda), aceite de oliva (1 cda), glicerina (1 cda) y agua (½ L).',
    procedure: [
      'Extracción acuosa: En ½ L de agua se hierven los tallos y acículas de romero junto con las hojas de aguacate; se deja enfriar y se filtra.',
      'Fusión y emulsión: Se regresa el filtrado al fuego, se añade la ralladura de jabón, pulpa de sábila, extractos de caléndula y manzanilla, más los aceites y glicerina.',
      'Moldeado: Se mezcla continuamente hasta lograr consistencia homogénea y se pasa a moldes. Acción microbicida, fungicida, antiinflamatoria, cicatrizante y tonificante.'
    ]
  },
  {
    code: 'FÓRMULA 03 · UNGÜENTO RUBEFACIENTE',
    title: 'Bálsamo Analgésico para Dolor Muscular, Articular y Várices',
    benefit: 'Sensación reconfortante de alivio focalizado para zonas tensas o cansadas.',
    keyActives: ['Salicilato de metilo', 'Alcanfor', 'Extractos calmantes'],
    ingredients:
      'Salicilato de metilo, sales de alcanfor, vehículos emolientes y extractos herbales calmantes.',
    procedure: [
      'Solubilización activa: Se mezcla el salicilato de metilo con las sales de alcanfor agitando hasta su completa disolución.',
      'Homogeneización: Se incorporan gradualmente los excipientes base mezclando de forma constante hasta obtener una textura uniforme.',
      'Aplicación dirigida: Auxiliar en dolor muscular, artritis, hombros, rodillas, nervio ciático, golpes y moretones por su efecto rubefaciente. En várices con ardor o comezón, aplicar suavemente de abajo hacia arriba.'
    ]
  },
  {
    code: 'FÓRMULA 04 · GEL BOTÁNICO PROTECTOR',
    title: 'Gel Repelente, Acaricida y Parasiticida Capilar',
    benefit: 'Textura ligera y limpia con extractos macerados de alta concentración botánica.',
    keyActives: ['Floripondio', 'Conguera', 'Paraíso', 'Higuerilla y ruda'],
    ingredients:
      'Gel base neutro (1 L o 1 kg) y tintura botánica concentrada (400 ml) macerada de floripondio, conguera, paraíso, higuerilla y ruda.',
    procedure: [
      'Estandarización de tintura: Se emplean 400 ml de extracto hidroalcohólico rico en alcaloides y terpenos vegetales de acción defensiva.',
      'Incorporación en frío: Se mezcla el gel base con la tintura botánica en proporción 1:0.4 agitando hasta lograr un gel cristalino y homogéneo.',
      'Uso tópico y capilar: Funciona como repelente, parasiticida aplicable en cuero cabelludo y auxiliar calmante superficial.'
    ]
  },
  {
    code: 'FÓRMULA 05 · LÍNEA CAPILAR Y EMULSIONES',
    title: 'Shampoos Botánicos y Cremas Hidratantes (Formulación Base)',
    benefit: 'Limpieza suave y nutrición diaria sin sulfatos agresivos ni pesadez.',
    keyActives: ['Romero', 'Ortiga', 'Manzanilla', 'Caléndula y sábila'],
    ingredients:
      'Base limpiadora suave libre de sulfatos agresivos (shampoos) o fase oleosa con aceite de oliva, almendras dulces y glicerina (cremas), enriquecidas con infusiones y tinturas de romero, ortiga, manzanilla, caléndula y sábila.',
    procedure: [
      'Fase acuosa herbal: Se prepara una infusión o decocción controlada de las plantas seleccionadas para preservar flavonoides y ácidos fenólicos.',
      'Emulsión y ajuste: Se integra la fase herbal a la base limpia del shampoo o crema a temperatura controlada para evitar la degradación térmica de los activos.',
      'Estabilización: Se homogeneiza hasta lograr la viscosidad ideal para la nutrición folicular y la hidratación dérmica diaria.'
    ]
  }
];

const METABOLITE_ANIMATIONS = [
  {
    id: 'flavonoides',
    label: 'Flavonoides y Fenoles',
    formula: 'C₁₅H₁₀O₂ · Anillo fenólico (-OH)',
    groupTag: '-OH',
    role: 'Aportan pigmentación, protegen células frente a radiación UV y forman barrera natural contra hongos y bacterias.',
    application: 'Defensa UV y barrera antimicrobiana en piel y cabello'
  },
  {
    id: 'taninos',
    label: 'Taninos',
    formula: 'Polifenoles astringentes',
    groupTag: 'Polifenol',
    role: 'Reducen la proliferación de microorganismos micro y macroscópicos con efecto astringente, tonificante y cicatrizante.',
    application: 'Astringencia y tonificación en piel irritada'
  },
  {
    id: 'terpenos',
    label: 'Terpenos y Terpenoides',
    formula: '(C₅H₈)ₙ · Isoprenoides aromáticos',
    groupTag: 'C₅H₈',
    role: 'Proveen aroma botánico natural y actúan como agentes protectores y calmantes frente a agresiones externas.',
    application: 'Aroma herbal y calma en cuidado capilar y dérmico'
  },
  {
    id: 'alcaloides',
    label: 'Alcaloides Vegetales',
    formula: 'Compuestos nitrogenados bioactivos',
    groupTag: 'N-Bioactivo',
    role: 'Ejercen actividad defensiva, repelente y parasiticida en extractos botánicos concentrados.',
    application: 'Protección y control tópico en fórmulas botánicas'
  }
];

const SCIENTIFIC_PILLARS = [
  {
    tag: 'FITOQUÍMICA Y FARMACOGNOSIA',
    title: '¿Por qué funcionan los activos vegetales?',
    points: [
      'La fitoquímica estudia los componentes biológicos de las plantas con importancia medicinal, mientras que la farmacognosia analiza los metabolitos químicos responsables de su actividad.',
      'Los metabolitos son moléculas esenciales generadas durante el metabolismo vegetal para la estructura celular, adaptación y defensa natural de la planta, las cuales aprovecha nuestra piel al aplicarse tópicamente.'
    ]
  },
  {
    tag: 'METABOLITOS SECUNDARIOS ACTIVOS',
    title: 'Acción biológica en piel y cabello',
    points: [
      'Flavonoides y Ácidos Fenólicos: Aportan pigmentación, protegen las células frente a la radiación UV y ejercen una barrera natural contra hongos y bacterias.',
      'Taninos: Reducen la proliferación de microorganismos micro y macroscópicos, brindando efecto astringente, tonificante y cicatrizante en piel irritada.',
      'Terpenos y Terpenoides: Proveen el aroma botánico natural y actúan como agentes protectores y calmantes frente a agresiones externas.',
      'Alcaloides vegetales: Compuestos orgánicos nitrogenados que confieren actividad defensiva, repelente y parasiticida en formulaciones especializadas.'
    ]
  },
  {
    tag: 'CALIDAD Y NORMATIVA',
    title: 'Respaldo de Farmacopea y control de proceso',
    points: [
      'Nuestras formulaciones toman como referencia los principios de la Farmacopea Herbolaria y los lineamientos regulatorios de COFEPRIS para el aprovechamiento seguro de derivados de plantas medicinales.',
      'Al trabajar con decocciones, tinturas y vehículos nobles (glicerina, aceite de oliva y almendras dulces), se conserva la integridad de los metabolitos sin rellenos agresivos.'
    ]
  }
];

function BrandLogoMark({ size = 42, compact = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      className={compact ? 'brand-mark brand-mark-compact' : 'brand-mark'}
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      {!imgFailed ? (
        <img
          src={TOP_LOGO_IMAGE}
          alt="Logo CAR STORE"
          className="brand-logo-img"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <Leaf size={Math.max(15, Math.round(size * 0.45))} />
      )}
    </span>
  );
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [activeTab, setActiveTab] = useState('inicio');
  const [storageWarning, setStorageWarning] = useState('');
  const [openProcessCode, setOpenProcessCode] = useState(null);
  const [activeMetabolite, setActiveMetabolite] = useState(METABOLITE_ANIMATIONS[0]);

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
  const [authMode, setAuthMode] = useState('register');
  const [authForm, setAuthForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    email: '',
    password: ''
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authFeedback, setAuthFeedback] = useState({ type: '', text: '' });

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

  useEffect(() => {
    if (!supabase?.auth) return;
    supabase.auth
      .getSession()
      .then(({ data }) => {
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
      })
      .catch(() => {});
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
          .map(product => {
            const rawDesc =
              typeof product.description === 'string' && product.description.trim()
                ? product.description.trim()
                : 'Extractos botánicos naturales, aceites vegetales y glicerina.';
            const cleanIngredients = /^ingredientes:/i.test(rawDesc)
              ? rawDesc
              : `Ingredientes: ${rawDesc}`;

            return {
              ...product,
              price: Number(product.price),
              category:
                typeof product.category === 'string' && product.category.trim()
                  ? product.category
                  : 'Sin categoría',
              description: cleanIngredients,
              unit: typeof product.unit === 'string' ? product.unit : 'pieza',
              image_url: typeof product.image_url === 'string' ? product.image_url : ''
            };
          });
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
          <BrandLogoMark size={42} />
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
            className={activeTab === 'respaldo' ? 'nav-tab active-tab' : 'nav-tab'}
            onClick={() => goToTab('respaldo')}
          >
            Respaldo Científico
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
                    Fórmulas y procesos
                  </button>
                </div>
                <div className="hero-note">
                  <span className="note-dot" /> Ingredientes naturales · Libre de sulfatos
                </div>
              </div>

              <div className="hero-art" aria-label="Jardín botánico animado con lavanda, abejas y brisa">
                <div className="art-circle" />

                <svg className="wind-lines" viewBox="0 0 360 220" fill="none" aria-hidden="true">
                  <path
                    className="wind-path wind-path-1"
                    d="M24 62 C85 48, 125 78, 188 60 C215 52, 232 34, 218 22 C206 12, 192 22, 198 34"
                  />
                  <path
                    className="wind-path wind-path-2"
                    d="M45 112 C110 98, 165 126, 245 104 C274 96, 288 76, 274 65 C262 56, 250 66, 256 77"
                  />
                  <path
                    className="wind-path wind-path-3"
                    d="M72 158 C135 148, 185 168, 255 152"
                  />
                </svg>

                <svg className="botanical-garden-svg" viewBox="0 0 340 280" fill="none" aria-hidden="true">
                  <ellipse cx="170" cy="242" rx="126" ry="20" fill="#132944" fillOpacity="0.12" />
                  <path
                    d="M52 240 C95 216, 245 216, 288 240 C260 254, 80 254, 52 240 Z"
                    fill="#132944"
                  />

                  <g className="sway-lavender">
                    <path d="M128 226 C104 202, 92 184, 86 164 C104 176, 118 196, 130 224" fill="#2f5d46" />
                    <path d="M132 226 C122 196, 118 176, 118 154 C130 172, 135 194, 134 226" fill="#3c7357" />
                    <path d="M136 226 C150 202, 164 186, 174 168 C158 178, 145 198, 136 226" fill="#2f5d46" />

                    <path d="M131 226 Q116 155 104 92" stroke="#3c7357" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M133 226 Q132 145 132 74" stroke="#2f5d46" strokeWidth="2.8" strokeLinecap="round" />
                    <path d="M135 226 Q150 158 162 98" stroke="#3c7357" strokeWidth="2.5" strokeLinecap="round" />

                    <g fill="#7c5ba6">
                      <ellipse cx="101" cy="116" rx="5" ry="3.2" transform="rotate(-22 101 116)" />
                      <ellipse cx="108" cy="113" rx="5" ry="3.2" transform="rotate(18 108 113)" />
                      <ellipse cx="99" cy="105" rx="4.8" ry="3" transform="rotate(-22 99 105)" />
                      <ellipse cx="106" cy="102" rx="4.8" ry="3" transform="rotate(18 106 102)" />
                      <ellipse cx="102" cy="93" rx="4.4" ry="2.8" />
                    </g>

                    <g fill="#6b4897">
                      <ellipse cx="128" cy="104" rx="5.4" ry="3.4" transform="rotate(-20 128 104)" />
                      <ellipse cx="136" cy="101" rx="5.4" ry="3.4" transform="rotate(20 136 101)" />
                      <ellipse cx="127" cy="92" rx="5.2" ry="3.2" transform="rotate(-20 127 92)" />
                      <ellipse cx="135" cy="89" rx="5.2" ry="3.2" transform="rotate(20 135 89)" />
                      <ellipse cx="129" cy="80" rx="4.6" ry="3" transform="rotate(-18 129 80)" />
                      <ellipse cx="135" cy="78" rx="4.6" ry="3" transform="rotate(18 135 78)" />
                      <ellipse cx="132" cy="70" rx="4.2" ry="2.8" />
                    </g>

                    <g fill="#8c6bb5">
                      <ellipse cx="158" cy="120" rx="4.8" ry="3" transform="rotate(-20 158 120)" />
                      <ellipse cx="165" cy="117" rx="4.8" ry="3" transform="rotate(20 165 117)" />
                      <ellipse cx="159" cy="108" rx="4.5" ry="2.8" transform="rotate(-18 159 108)" />
                      <ellipse cx="165" cy="106" rx="4.5" ry="2.8" transform="rotate(18 165 106)" />
                      <ellipse cx="162" cy="97" rx="4" ry="2.6" />
                    </g>
                  </g>

                  <g className="sway-chamomile">
                    <path d="M214 228 C196 208, 186 194, 180 178 C196 186, 206 202, 215 226" fill="#2f5d46" />
                    <path d="M218 228 C236 210, 248 196, 256 180 C240 188, 228 204, 218 226" fill="#3c7357" />

                    <path d="M216 228 Q210 176 202 134" stroke="#3c7357" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M217 228 Q224 168 232 122" stroke="#2f5d46" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M217 192 Q242 172 258 156" stroke="#3c7357" strokeWidth="2" strokeLinecap="round" />

                    <g transform="translate(202 132)">
                      <g fill="#fffdf9" stroke="#132944" strokeWidth="0.6">
                        <ellipse cx="0" cy="-8" rx="3.4" ry="6.2" />
                        <ellipse cx="0" cy="8" rx="3.4" ry="6.2" />
                        <ellipse cx="-8" cy="0" rx="6.2" ry="3.4" />
                        <ellipse cx="8" cy="0" rx="6.2" ry="3.4" />
                        <ellipse cx="-5.6" cy="-5.6" rx="3.4" ry="5.8" transform="rotate(-45 -5.6 -5.6)" />
                        <ellipse cx="5.6" cy="-5.6" rx="3.4" ry="5.8" transform="rotate(45 5.6 -5.6)" />
                        <ellipse cx="-5.6" cy="5.6" rx="3.4" ry="5.8" transform="rotate(45 -5.6 5.6)" />
                        <ellipse cx="5.6" cy="5.6" rx="3.4" ry="5.8" transform="rotate(-45 5.6 5.6)" />
                      </g>
                      <circle cx="0" cy="0" r="4.6" fill="#d99b26" />
                    </g>

                    <g transform="translate(232 120)">
                      <g fill="#fffdf9" stroke="#132944" strokeWidth="0.6">
                        <ellipse cx="0" cy="-9" rx="3.6" ry="6.6" />
                        <ellipse cx="0" cy="9" rx="3.6" ry="6.6" />
                        <ellipse cx="-9" cy="0" rx="6.6" ry="3.6" />
                        <ellipse cx="9" cy="0" rx="6.6" ry="3.6" />
                        <ellipse cx="-6.2" cy="-6.2" rx="3.6" ry="6.2" transform="rotate(-45 -6.2 -6.2)" />
                        <ellipse cx="6.2" cy="-6.2" rx="3.6" ry="6.2" transform="rotate(45 6.2 -6.2)" />
                        <ellipse cx="-6.2" cy="6.2" rx="3.6" ry="6.2" transform="rotate(45 -6.2 6.2)" />
                        <ellipse cx="6.2" cy="6.2" rx="3.6" ry="6.2" transform="rotate(-45 6.2 6.2)" />
                      </g>
                      <circle cx="0" cy="0" r="5" fill="#d99b26" />
                    </g>

                    <circle cx="259" cy="155" r="5" fill="#fffdf9" stroke="#132944" strokeWidth="0.6" />
                    <circle cx="259" cy="155" r="2.3" fill="#d99b26" />
                  </g>

                  <g className="bee-flight-one">
                    <g transform="translate(168 68)">
                      <ellipse className="bee-wing" cx="-2" cy="-6" rx="5" ry="2.6" fill="#ffffff" fillOpacity="0.82" />
                      <ellipse className="bee-wing" cx="3" cy="-6" rx="5" ry="2.6" fill="#ffffff" fillOpacity="0.82" />
                      <ellipse cx="0" cy="0" rx="7.5" ry="5.2" fill="#e5a920" stroke="#132944" strokeWidth="0.8" />
                      <path d="M-2.5 -4.6 L-2.5 4.6 M1.5 -4.6 L1.5 4.6" stroke="#132944" strokeWidth="1.8" />
                      <circle cx="6.2" cy="-1.2" r="1.2" fill="#132944" />
                    </g>
                  </g>

                  <g className="bee-flight-two">
                    <g transform="translate(254 88)">
                      <ellipse className="bee-wing" cx="-2" cy="-5" rx="4.2" ry="2.2" fill="#ffffff" fillOpacity="0.82" />
                      <ellipse className="bee-wing" cx="2.5" cy="-5" rx="4.2" ry="2.2" fill="#ffffff" fillOpacity="0.82" />
                      <ellipse cx="0" cy="0" rx="6.2" ry="4.4" fill="#e5a920" stroke="#132944" strokeWidth="0.8" />
                      <path d="M-2 -3.8 L-2 3.8 M1.2 -3.8 L1.2 3.8" stroke="#132944" strokeWidth="1.5" />
                      <circle cx="5" cy="-1" r="1" fill="#132944" />
                    </g>
                  </g>
                </svg>

                <div className="art-leaf">
                  <Sparkles size={26} strokeWidth={1.5} />
                </div>
              </div>
            </section>

            <section className="bottom-banner">
              <div>
                <span className="eyebrow">FITOQUÍMICA Y FORMULACIÓN</span>
                <h2>
                  Conoce nuestras fórmulas herbales tecnificadas
                  <br />
                  <em>y el respaldo científico detrás de cada activo.</em>
                </h2>
                <div className="hero-actions banner-cta">
                  <button type="button" className="primary-link" onClick={() => goToTab('procesos')}>
                    Ver procesos <ArrowRight size={17} />
                  </button>
                  <button
                    type="button"
                    className="secondary-link banner-secondary"
                    onClick={() => goToTab('respaldo')}
                  >
                    Por qué son efectivos
                  </button>
                </div>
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
                <p>Cada ficha muestra los ingredientes activos utilizados en su formulación.</p>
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
                  placeholder="Buscar por nombre o ingrediente..."
                />
              </label>
            </div>

            {demo && (
              <div className="notice">
                Estás viendo productos de demostración. Conecta Supabase para mostrar tu catálogo completo.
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
            <div
              className="students-hero-banner"
              style={{ backgroundImage: `url(${STUDENTS_HERO_IMAGE})` }}
            >
              <div className="students-hero-overlay">
                <span className="eyebrow students-eyebrow">
                  <span className="eyebrow-line students-line" /> LABORATORIO Y FORMULACIÓN BOTÁNICA
                </span>
                <h2>
                  Fórmulas y procedimientos
                  <br />
                  <em>de elaboración artesanal.</em>
                </h2>
                <p>
                  Investigación, extracción botánica y control de lote para conservar íntegros los
                  metabolitos activos de cada planta.
                </p>
              </div>
            </div>

            <div className="minimal-formula-grid">
              {TECHNICAL_PROCESSES.map((item, idx) => {
                const isOpen = openProcessCode === item.code;
                return (
                  <article className="formula-minimal-card" key={item.code}>
                    <div className="formula-top-row">
                      <span className="formula-index">0{idx + 1}</span>
                      <span className="formula-badge">
                        <FlaskConical size={13} /> {item.code}
                      </span>
                    </div>

                    <h3>{item.title}</h3>
                    <p className="formula-benefit">{item.benefit}</p>

                    <div className="formula-chips">
                      {item.keyActives.map(activeName => (
                        <span className="formula-chip" key={activeName}>
                          {activeName}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="formula-toggle-btn"
                      onClick={() => setOpenProcessCode(isOpen ? null : item.code)}
                      aria-expanded={isOpen}
                    >
                      <span>{isOpen ? 'Ocultar fórmula y pasos' : 'Ver ingredientes y proceso'}</span>
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>

                    {isOpen && (
                      <div className="formula-details">
                        <p className="tech-ingredients">
                          <strong>Ingredientes:</strong> {item.ingredients}
                        </p>
                        <ol className="tech-steps">
                          {item.procedure.map((step, stepIdx) => (
                            <li key={stepIdx}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="bottom-banner story-cta-box">
              <div>
                <span className="eyebrow">FUNDAMENTO FITOQUÍMICO</span>
                <h2>
                  ¿Quieres conocer por qué funcionan?
                  <br />
                  <em>Revisa el respaldo de nuestros metabolitos activos.</em>
                </h2>
                <button
                  type="button"
                  className="primary-link banner-cta"
                  onClick={() => goToTab('respaldo')}
                >
                  Ver respaldo científico <ArrowRight size={17} />
                </button>
              </div>
              <span className="banner-symbol">
                <Sprout size={56} strokeWidth={1.2} />
              </span>
            </div>
          </section>
        )}

        {activeTab === 'respaldo' && (
          <section className="story-section">
            <div className="story-hero-box">
              <span className="eyebrow">
                <span className="eyebrow-line" /> FITOQUÍMICA · FARMACOGNOSIA · FARMACOPEA
              </span>
              <h2>
                ¿Por qué son realmente efectivos
                <br />
                <em>nuestros productos herbales?</em>
              </h2>
              <p>
                La eficacia de CAR STORE se sustenta en la fitoquímica y la farmacognosia: el
                aprovechamiento directo de los metabolitos secundarios que las plantas sintetizan
                para su propia defensa, protección solar y regeneración celular.
              </p>
            </div>

            <div className="chem-lab-panel" aria-label="Esquema químico de metabolitos secundarios">
              <div className="chem-lab-header">
                <div>
                  <span className="eyebrow">ESTRUCTURA Y VÍA FITOQUÍMICA</span>
                  <h3>{activeMetabolite.label}</h3>
                </div>
                <div className="chem-selector" role="tablist" aria-label="Seleccionar metabolito">
                  {METABOLITE_ANIMATIONS.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      className={activeMetabolite.id === item.id ? 'chem-pill active' : 'chem-pill'}
                      onClick={() => setActiveMetabolite(item)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="chem-stage">
                <svg
                  className="chem-svg"
                  viewBox="0 0 460 190"
                  role="img"
                  aria-label={`Diagrama químico de ${activeMetabolite.label}`}
                >
                  {/* Paso 1: Planta / Extracto */}
                  <g transform="translate(18, 42)">
                    <rect
                      x="0"
                      y="0"
                      width="104"
                      height="106"
                      rx="10"
                      fill="#ffffff"
                      stroke="#132944"
                      strokeWidth="1.4"
                    />
                    <path d="M52 78 L52 34" stroke="#2f5d46" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M52 54 C36 46, 30 34, 34 26 C44 28, 50 38, 52 54" fill="#3c7357" />
                    <path d="M52 46 C68 38, 74 26, 70 18 C60 20, 54 30, 52 46" fill="#2f5d46" />
                    <text x="52" y="93" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#132944">
                      EXTRACTO HERBAL
                    </text>
                  </g>

                  {/* Flecha 1 -> 2 */}
                  <line
                    className="chem-flow-line"
                    x1="126"
                    y1="95"
                    x2="164"
                    y2="95"
                    stroke="#6e1d2b"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  <polygon points="164,91 172,95 164,99" fill="#6e1d2b" />

                  {/* Paso 2: Anillo aromático / núcleo químico centrado */}
                  <g transform="translate(230, 95)">
                    <circle cx="0" cy="0" r="54" fill="#ffffff" stroke="rgba(19, 41, 68, 0.16)" strokeWidth="1.2" />
                    <g className="chem-ring-spin">
                      <polygon
                        points="0,-32 27.7,-16 27.7,16 0,32 -27.7,16 -27.7,-16"
                        fill="rgba(19, 41, 68, 0.04)"
                        stroke="#132944"
                        strokeWidth="2.2"
                      />
                      <circle
                        cx="0"
                        cy="0"
                        r="18"
                        fill="none"
                        stroke="#6e1d2b"
                        strokeWidth="1.4"
                        strokeDasharray="8 6"
                      />
                      <circle cx="27.7" cy="-16" r="4" fill="#6e1d2b" />
                      <circle cx="-27.7" cy="16" r="4" fill="#2f5d46" />
                    </g>
                    <text x="0" y="4" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6e1d2b">
                      {activeMetabolite.groupTag}
                    </text>
                    <text x="0" y="72" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#132944">
                      NÚCLEO ACTIVO
                    </text>
                  </g>

                  {/* Flecha 2 -> 3 */}
                  <line
                    className="chem-flow-line"
                    x1="288"
                    y1="95"
                    x2="326"
                    y2="95"
                    stroke="#6e1d2b"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  <polygon points="326,91 334,95 326,99" fill="#6e1d2b" />

                  {/* Paso 3: Acción tópica en piel / cabello */}
                  <g transform="translate(338, 42)">
                    <rect
                      x="0"
                      y="0"
                      width="104"
                      height="106"
                      rx="10"
                      fill="#ffffff"
                      stroke="#132944"
                      strokeWidth="1.4"
                    />
                    <path d="M18 46 Q52 34 86 46" stroke="#132944" strokeWidth="2" fill="none" />
                    <path d="M18 58 Q52 46 86 58" stroke="#4b5d73" strokeWidth="1.5" fill="none" />
                    <circle className="chem-pulse-node" cx="52" cy="46" r="7" fill="rgba(110, 29, 43, 0.22)" />
                    <circle cx="52" cy="46" r="3.5" fill="#6e1d2b" />
                    <text x="52" y="78" textAnchor="middle" fontSize="9" fontWeight="600" fill="#6e1d2b">
                      ACCIÓN TÓPICA
                    </text>
                    <text x="52" y="93" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#132944">
                      PIEL / CABELLO
                    </text>
                  </g>
                </svg>

                <div className="chem-readout">
                  <span className="chem-formula-tag">{activeMetabolite.formula}</span>
                  <h4>{activeMetabolite.label}</h4>
                  <p>{activeMetabolite.role}</p>
                  <small>
                    <strong>Función:</strong> {activeMetabolite.application}
                  </small>
                </div>
              </div>
            </div>

            <div className="tech-grid">
              {SCIENTIFIC_PILLARS.map(pillar => (
                <article className="tech-card" key={pillar.tag}>
                  <div className="tech-card-head">
                    <span className="eyebrow">{pillar.tag}</span>
                    <ShieldCheck size={18} />
                  </div>
                  <h3>{pillar.title}</h3>
                  <ul className="science-list">
                    {pillar.points.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <div className="bottom-banner story-cta-box">
              <div>
                <span className="eyebrow">CUIDADO PERSONAL CONSCIENTE</span>
                <h2>
                  Explora las fórmulas disponibles
                  <br />
                  <em>con sus ingredientes detallados.</em>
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
                Preparamos y empacamos cada pedido protegiendo la estabilidad de sus extractos y
                aceites naturales durante todo el trayecto.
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
          <BrandLogoMark size={34} compact />
          <span>
            CAR STORE<span className="brand-dot">.</span>
            <small>BOTÁNICA & CUIDADO PERSONAL</small>
          </span>
        </a>
        <p>Cuidado personal consciente con ingredientes herbales.</p>
        <small>© {new Date().getFullYear()} CAR STORE. Todos los derechos reservados.</small>
      </footer>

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