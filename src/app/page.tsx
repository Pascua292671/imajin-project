import Navbar from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import FeaturedGigsAndArtists from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0118]">
      <Navbar />
      <Hero />
      <FeaturedGigsAndArtists />
      <HowItWorks />  
      <Footer />
    </div>
  );
}
