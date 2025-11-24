import HeroSection from "@/components/sections/HeroSection";
import LaptopSection from "@/components/sections/LaptopSection";
import SaleSection from "@/components/sections/SaleSection";
import ServicesSection from "@/components/sections/ServicesSection";
import WatchesSection from "@/components/sections/WatchesSection";
import BlogSection from "@/components/sections/BlogSection";
import SmartPhoneSection from "@/components/sections/SmartPhoneSection";
import { ProductDemoCard } from "@/components/ui/ProductDemoCard";

const HomePage = () => {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <SmartPhoneSection />
      <WatchesSection />
      <LaptopSection />
      <SaleSection />
      <BlogSection />
      {/* <ProductDemoCard
        name="Demo Product"
        category="Electronics"
        price={299.99}
        imageUrl="/demo-product.jpg"
        rating={4.5}
        reviewCount={150}
      /> */}
    </>
  );
};

export default HomePage;
