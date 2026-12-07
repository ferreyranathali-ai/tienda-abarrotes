import { isSupabaseConfigured, supabase } from '../lib/supabase';

const PRODUCT_IMAGES = Array.from(
  { length: 18 },
  (_, index) => `/prod-${String(index + 1).padStart(2, '0')}.jpg`
);

function resolveProductImage(product, index) {
  const existing = typeof product?.image_url === 'string' ? product.image_url.trim() : '';
  if (existing) return existing;
  return PRODUCT_IMAGES[index % PRODUCT_IMAGES.length];
}

const demoProducts = [
  { id: 'demo-1', name: 'Aguacate Hass', description: 'Fresco, seleccionado por pieza.', price: 38.00, unit: 'kg', image_url: '/prod-01.jpg', category: 'Frutas y verduras', stock: 25 },
  { id: 'demo-2', name: 'Leche entera', description: 'Leche entera pasteurizada.', price: 29.50, unit: '1 L', image_url: '/prod-02.jpg', category: 'Lácteos', stock: 18 },
  { id: 'demo-3', name: 'Arroz', description: 'Arroz de grano largo.', price: 34.00, unit: 'kg', image_url: '/prod-03.jpg', category: 'Despensa', stock: 30 },
  { id: 'demo-4', name: 'Huevo blanco', description: 'Huevo fresco seleccionado.', price: 52.00, unit: 'docena', image_url: '/prod-04.jpg', category: 'Lácteos', stock: 12 },
  { id: 'demo-5', name: 'Jitomate saladet', description: 'Ideal para cocinar todos los días.', price: 28.00, unit: 'kg', image_url: '/prod-05.jpg', category: 'Frutas y verduras', stock: 20 },
  { id: 'demo-6', name: 'Aceite vegetal', description: 'Aceite vegetal para cocinar.', price: 42.00, unit: '900 ml', image_url: '/prod-06.jpg', category: 'Despensa', stock: 15 }
];

export async function getProducts() {
  if (!isSupabaseConfigured) {
    const mappedDemo = demoProducts.map((p, idx) => ({
      ...p,
      image_url: resolveProductImage(p, idx)
    }));
    return { products: mappedDemo, demo: true, error: null };
  }

  const { data, error } = await supabase
    .from('products')
    .select('id, name, description, price, unit, image_url, stock, categories(name)')
    .eq('is_active', true)
    .order('name');

  if (error) return { products: [], demo: false, error };
  const products = (data ?? []).map((p, idx) => ({
    ...p,
    image_url: resolveProductImage(p, idx),
    category: p.categories?.name ?? 'Otros'
  }));
  return { products, demo: false, error: null };
}
