import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import Home from './pages/Home.jsx';
import StoryPage from './pages/StoryPage.jsx';
import Contact from './pages/Contact.jsx';
import Policy from './pages/Policy.jsx';
import Shop from './pages/Shop.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Checkout from './pages/Checkout.jsx';
import ComingSoon from './pages/ComingSoon.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="shop/:slug" element={<ProductDetail />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="collections" element={<ComingSoon title="Collections" />} />
        <Route path="our-story" element={<StoryPage />} />
        <Route path="contact" element={<Contact />} />
        <Route path="policy/:slug" element={<Policy />} />
        <Route path="*" element={<ComingSoon title="Page not found" notFound />} />
      </Route>
    </Routes>
  );
}
