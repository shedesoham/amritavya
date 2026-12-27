import { useState } from 'react';
import { Pause, Play, Sparkles } from 'lucide-react';
import { OFFERS } from '../../data/offers.js';
import '../../styles/offer-marquee.css';

export default function OfferMarquee() {
  const [paused, setPaused] = useState(false);
  if (!OFFERS.length) return null;
  const group = [...OFFERS, ...OFFERS]; // repeated so one group is always wider than the screen
  return (
    <div className={'om' + (paused ? ' is-paused' : '')} role="region" aria-label="Special offers">
      <div className="om__view">
        <div className="om__track">
          {[0, 1].map((g) => (
            <ul className="om__group" key={g} aria-hidden={g === 1 || undefined}>
              {group.map((o, i) => (
                <li key={`${o.id}-${i}`}><Sparkles size={14} aria-hidden="true" /><span>{o.text}</span></li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button type="button" className="om__btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Resume scrolling offers' : 'Pause scrolling offers'}>
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}
