import { useParams, Link } from 'react-router-dom';
import Seo from '../components/common/Seo.jsx';

const TITLES = { shipping: 'Shipping Policy', returns: 'Return Policy', privacy: 'Privacy Policy' };

export default function Policy() {
  const { slug } = useParams();
  const title = TITLES[slug] || 'Policy';
  return (
    <>
      <Seo title={title} />
      <div className="pagehead"><div className="wrap"><h1>{title}</h1></div></div>
      <section className="sec"><div className="wrap narrow">
        <p className="lead">Placeholder: the official {title.toLowerCase()} text will be provided by AMRITAVYA. Edit <code>src/pages/Policy.jsx</code> to add it.</p>
        <Link className="textlink" to="/">Back to home</Link>
      </div></section>
    </>
  );
}
