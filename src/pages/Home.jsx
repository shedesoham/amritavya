import Seo from '../components/common/Seo.jsx';
import Hero from '../components/home/Hero.jsx';
import BrandBanner from '../components/home/BrandBanner.jsx';
import { Collections } from '../components/home/CollectionsSection.jsx';
import { Philosophy, NatureMeetsBeauty, BrandStory, WhyChoose, OrderSteps } from '../components/home/HomeSections.jsx';
import '../styles/home-3d.css';

export default function Home() {
  return (
    <>
      <Seo description="AMRITAVYA – pure herbal beauty and wellness, inspired by nature and Indian herbal traditions." />
      <Hero />
      
      <Philosophy />
      <Collections />
      <NatureMeetsBeauty />
      <BrandBanner />
      <WhyChoose />
      <OrderSteps />
    </>
  );
}
