import { isSupabaseConfigured, supabase } from '../lib/supabase';

const demoProducts = [
  { id: 'demo-1', name: 'Aguacate Hass', description: 'Fresco, seleccionado por pieza.', price: 38.00, unit: 'kg', image_url: '', category: 'Frutas y verduras', stock: 25 },
  { id: 'demo-2', name: 'Leche entera', description: 'Leche entera pasteurizada.', price: 29.50, unit: '1 L', image_url: '', category: 'Lácteos', stock: 18 },
  { id: 'demo-3', name: 'Arroz', description: 'Arroz de grano largo.', price: 34.00, unit: 'kg', image_url: '', category: 'Despensa', stock: 30 },
  { id: 'demo-4', name: 'Huevo blanco', description: 'Huevo fresco seleccionado.', price: 52.00, unit: 'docena', image_url: '', category: 'Lácteos', stock: 12 },
  { id: 'demo-5', name: 'Jitomate saladet', description: 'Ideal para cocinar todos los días.', price: 28.00, unit: 'kg', image_url: '', category: 'Frutas y verduras', stock: 20 },
  { id: 'demo-6', name: 'Aceite vegetal', description: 'Aceite vegetal para cocinar.', price: 42.00, unit: '900 ml', image_url: '', category: 'Despensa', stock: 15 }
];

export async function getProducts() {
  if (!isSupabaseConfigured) return { products: demoProducts, demo: true, error: null };

  const { data, error } = await supabase
    .from('products')
    .select('id, name, description, price, unit, image_url, stock, categories(name)')
    .eq('is_active', true)
    .order('name');

  if (error) return { products: [], demo: false, error };
  const products = (data ?? []).map((p) => ({
    ...p,
    category: p.categories?.name ?? 'Otros'
  }));
  return { products, demo: false, error: null };
}
