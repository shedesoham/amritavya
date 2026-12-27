import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import Seo from '../components/common/Seo.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ProductCard from '../components/products/ProductCard.jsx';
import { CATEGORIES, PRODUCTS } from '../data/products.js';
import { startingPrice, getVariants } from '../data/products.js';

const SORTS = [['default', 'Default'], ['az', 'Name: A to Z'], ['za', 'Name: Z to A'], ['low', 'Price: Low to High'], ['high', 'Price: High to Low']];
const priced = (p) => startingPrice(p); // lowest purchasable variant price, or null

export function filterProducts(list, { q, cat, sort }) {
  const term = q.trim().toLowerCase();
  let out = list.filter((p) => (!cat || p.category === cat) && (!term || [p.name, p.category, p.short, ...getVariants(p).map((x) => x.netWeight)].join(' ').toLowerCase().includes(term)));
  if (sort === 'az') out = [...out].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'za') out = [...out].sort((a, b) => b.name.localeCompare(a.name));
  if (sort === 'low' || sort === 'high') {
    const dir = sort === 'low' ? 1 : -1; // unpriced products always last
    out = [...out].sort((a, b) => (priced(a) === null) - (priced(b) === null) || (priced(a) === null ? 0 : (priced(a) - priced(b)) * dir));
  }
  return out;
}

const Leaf = ({ className }) => (
  <svg className={className} viewBox="0 0 120 200" aria-hidden="true"><path d="M60 196C8 150 4 70 60 4c56 66 52 146 0 192z" fill="currentColor" /><path d="M60 190V30" stroke="#FAF7EF" strokeOpacity=".5" strokeWidth="2" /></svg>
);

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const cat = CATEGORIES.includes(params.get('category')) ? params.get('category') : '';
  const sort = SORTS.some(([k]) => k === params.get('sort')) ? params.get('sort') : 'default';
  const set = (key, val) => setParams((cur) => { const n = new URLSearchParams(cur); val && val !== 'default' ? n.set(key, val) : n.delete(key); return n; }, { replace: true });
  const clear = () => setParams({}, { replace: true });
  const active = !!(q || cat || sort !== 'default');
  const list = useMemo(() => filterProducts(PRODUCTS, { q, cat, sort }), [q, cat, sort]);
  const catEmpty = cat && !PRODUCTS.some((p) => p.category === cat);

  return (
    <>
      <Seo title="Shop" description="Shop AMRITAVYA herbal beauty essentials – Rose Powder, Neem Leaf Powder, Pure Multani Mitti and Rose Water." />
      <header className="shophead">
        <Leaf className="shophead__leaf shophead__leaf--a" /><Leaf className="shophead__leaf shophead__leaf--b" />
        <motion.div className="wrap" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}>
          <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Shop</span></nav>
          <h1>Discover Nature’s Goodness</h1>
          <p>Explore our herbal beauty essentials, inspired by nature and created for your everyday self-care rituals.</p>
        </motion.div>
      </header>

      <section className="sec shop" aria-label="Products">
        <div className="wrap">
          <div className="tools">
            <label className="tools__search"><span className="sr">Search products</span><Search size={18} aria-hidden="true" />
              <input type="search" value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search products" />
              {q && <button type="button" onClick={() => set('q', '')} aria-label="Clear search"><X size={16} /></button>}
            </label>
            <div className="chips" role="group" aria-label="Filter by category">
              {['', ...CATEGORIES].map((c) => <button key={c || 'all'} type="button" className={'chip' + (cat === c ? ' is-on' : '')} aria-pressed={cat === c} onClick={() => set('category', c)}>{c || 'All Products'}</button>)}
            </div>
            <label className="tools__sort"><span className="sr">Sort products</span>
              <select value={sort} onChange={(e) => set('sort', e.target.value)}>{SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          </div>
          <div className="tools__meta"><p aria-live="polite">{list.length} {list.length === 1 ? 'product' : 'products'}</p>{active && <button type="button" className="textbtn" onClick={clear}>Clear filters</button>}</div>

          {list.length ? (
            <ul className="pgrid"><AnimatePresence>{list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</AnimatePresence></ul>
          ) : catEmpty ? (
            <EmptyState title="No products in this category yet" text="New AMRITAVYA products will appear here soon." onAction={clear} actionLabel="View All Products" />
          ) : (
            <EmptyState title="No matching products" text="We couldn’t find anything for your search. Try a different word or clear the filters." onAction={clear} actionLabel="Clear Filters" />
          )}
        </div>
      </section>
    </>
  );
}
