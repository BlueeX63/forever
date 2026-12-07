import React from "react";
import Hero from "../components/Hero";
import CuratedCollections from "../components/CuratedCollections";
import LatestCollection from "../components/LatestCollection";
import BestSeller from "../components/BestSeller";
import BrandStorySection from "../components/BrandStorySection";
import TestimonialsSection from "../components/TestimonialsSection";
import OurPolicy from "../components/OurPolicy";

const Home = () => {
  return (
    <main>
      <Hero />
      <LatestCollection />
      <CuratedCollections />
      <BestSeller />
      <BrandStorySection />
      <TestimonialsSection />
      <OurPolicy />
    </main>
  );
};

export default Home;
