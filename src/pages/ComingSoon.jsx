import { Link } from 'react-router-dom';
import Seo from '../components/common/Seo.jsx';

// Temporary page for routes delivered in Phase 2 (catalogue, cart) – replaced by real pages next phase.
export default function ComingSoon({ title, notFound }) {
  return (
    <>
      <Seo title={title} />
      <section className="sec soon"><div className="wrap narrow">
        <h1>{title}</h1>
        <p className="lead">{notFound ? 'We couldn’t find that page.' : 'This part of the boutique is being prepared and opens soon.'}</p>
        <Link className="btn btn--forest" to="/">Back to home</Link>
      </div></section>
    </>
  );
}
