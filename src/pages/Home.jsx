import { useState } from 'react';
import AnatomySection from '@/components/home/AnatomySection';
import BrandsTrustSection from '@/components/home/BrandsTrustSection';
import CatalogMatrixSection from '@/components/home/CatalogMatrixSection';
import CategoriesIndex from '@/components/home/CategoriesIndex';
import DropBentoSection from '@/components/home/DropBentoSection';
import DropClubSection from '@/components/home/DropClubSection';
import HeroSection from '@/components/home/HeroSection';
import JournalFaqSection from '@/components/home/JournalFaqSection';
import LookbookSection from '@/components/home/LookbookSection';
import MidnightVaultSection from '@/components/home/MidnightVaultSection';
import TickerStrip from '@/components/home/TickerStrip';

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeBrand, setActiveBrand] = useState('all');
  const [activeSize, setActiveSize] = useState('all');

  return (
    <>
      <HeroSection />
      <TickerStrip />
      <CategoriesIndex onSelectCategory={setActiveCategory} />
      <DropBentoSection />
      <AnatomySection />
      <MidnightVaultSection />
      <CatalogMatrixSection
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        activeBrand={activeBrand}
        onBrandChange={setActiveBrand}
        activeSize={activeSize}
        onSizeChange={setActiveSize}
      />
      <BrandsTrustSection />
      <LookbookSection />
      <JournalFaqSection />
      <DropClubSection />
    </>
  );
}
