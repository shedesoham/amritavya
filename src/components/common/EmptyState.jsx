import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';

export default function EmptyState({ title, text, onAction, actionLabel, to, toLabel = 'Continue Shopping' }) {
  return (
    <div className="empty" role="status">
      <span className="ico"><Leaf size={24} strokeWidth={1.4} /></span>
      <h2 className="h3">{title}</h2>
      <p>{text}</p>
      <div className="empty__act">
        {onAction && <button type="button" className="btn btn--forest" onClick={onAction}>{actionLabel}</button>}
        {to && <Link className="btn btn--ghost-dark" to={to}>{toLabel}</Link>}
      </div>
    </div>
  );
}
