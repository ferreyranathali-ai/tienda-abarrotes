import React, { useState } from 'react';
import { Plus, ShoppingBag } from 'lucide-react';

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

export default function ProductCard({ product, onAdd }) {
  const [failedImage, setFailedImage] = useState(null);
  return (
    <article className="product-card">
      <div className="product-image">
        {product.image_url && failedImage !== product.image_url
          ? <img src={product.image_url} alt={product.name} loading="lazy" onError={() => setFailedImage(product.image_url)} />
          : <div className="image-placeholder"><ShoppingBag size={34} strokeWidth={1.2} /><span>Producto fresco</span></div>}
        <span className="category-tag">{product.category}</span>
      </div>
      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p>{product.description || 'Calidad y frescura para tu hogar.'}</p>
        </div>
        <div className="product-bottom">
          <div><strong>{money.format(Number(product.price))}</strong><small> / {product.unit || 'pieza'}</small></div>
          <button className="add-button" onClick={() => onAdd(product)} aria-label={`Agregar ${product.name}`}><Plus size={18} /></button>
        </div>
      </div>
    </article>
  );
}
