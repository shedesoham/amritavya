import Seo from '../components/common/Seo.jsx';
import { BrandStory, Philosophy, WhyChoose } from '../components/home/HomeSections.jsx';

export default function StoryPage() {
  return (
    <>
      <Seo title="Our Story" description="The philosophy behind AMRITAVYA – herbal beauty rooted in nature." />
      <div className="pagehead"><div className="wrap"><h1>Our Story</h1></div></div>
      <BrandStory /><Philosophy /><WhyChoose />
    </>
  );
}
