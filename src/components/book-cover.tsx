import type { Product } from '@/data/catalog';
export function BookCover({ product, className = '' }: { product: Product; className?: string }) {
  return <div className={`book-cover book-${product.tone} ${className}`} aria-hidden="true">
    <div className="book-cover-inner"><span className="book-imprint">P / H</span><span className="book-rule" /><span className="book-category">{product.category}</span><strong>{product.title}</strong><span className="book-motif">✳</span><small>PRAVEENA HUB</small></div>
  </div>;
}
