import { useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../common/Reveal.jsx';
import { COLLECTION_ITEMS } from '../../data/collections.js';

// Temporary packaging illustration, shown only until the real photo exists in /public/images/collections.
function PackArt({ item }) {
  const words = item.name.split(' ');
  return (
    <svg className="cx__art" viewBox="0 0 200 260" role="img" aria-label={`${item.name} packaging`}>
      {item.kind === 'bottle' ? (
        <>
          <rect x="82" y="14" width="36" height="34" rx="6" fill="#C7A13B" /><rect x="88" y="46" width="24" height="26" fill="#E5D9B0" />
          <rect x="50" y="70" width="100" height="176" rx="30" fill={item.pack} /><rect x="64" y="110" width="72" height="96" rx="10" fill="#FAF7EF" />
        </>
      ) : (
        <>
          <path d="M42 22h116l8 224H34z" fill={item.pack} /><rect x="42" y="22" width="116" height="12" fill="#00000022" />
          <rect x="58" y="92" width="84" height="110" rx="10" fill="#FAF7EF" />
        </>
      )}
      <text x="100" y="128" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="600" fontSize="13" fill="#123D13" letterSpacing="2">AMRITAVYA</text>
      {words.map((w, i) => <text key={w} x="100" y={150 + i * 16} textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontSize="14" fill="#123D13">{w}</text>)}
    </svg>
  );
}

function Media({ item }) {
    const [failed, setFailed] = useState(false);

    const crop = item.slug === 'rose-water'
        ? 'center'
        : item.frontOnly || 'full';

    return (
        <div className="cx__media">
            <div className="cx__frame">

                {failed ? (
                    <PackArt item={item} />
                ) : (
                    <img
                        className={`cx__img cx__img--${crop}`}
                        src={import.meta.env.BASE_URL + item.image}
                        alt={`AMRITAVYA ${item.name}`}
                        loading="lazy"
                        decoding="async"
                        onError={() => setFailed(true)}
                    />
                )}

            </div>
        </div>
    );
}

function Card({ item, main, delay }) {
  return (
    <Reveal delay={delay}>
      <Link to={item.to} className={`cx__card ${main ? 'cx__card--main' : 'cx__card--sm'}`} style={{ '--bg': item.bg, '--accent': item.accent, '--ink-c': item.ink }} aria-label={`${item.cta}: ${item.name}`}>
        <Media item={item} />
        <div className="cx__txt">
          <h3>{item.name}</h3><p>{item.tag}</p>
          <span className="cx__cta">{item.cta}</span>
        </div>
      </Link>
    </Reveal>
  );
}

export function Collections() {
  const [main, ...rest] = COLLECTION_ITEMS;
  return (
    <section className="sec cx">
      <div className="wrap">
        <Reveal className="sec__head"><h2>Shop by collection</h2><Link className="textlink" to="/collections">View all collections</Link></Reveal>
        <div className="cx__grid">
          <Card item={main} main />
          <div className="cx__side">{rest.map((it, i) => <Card key={it.slug} item={it} delay={0.1 * (i + 1)} />)}</div>
        </div>
      </div>
    </section>
  );
}
export default Collections;
