import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { BestSellers } from "@/components/BestSellers";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <BestSellers />
      <footer className="py-10 border-t border-border">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p className="font-display tracking-wider mb-2">DARK VAULT</p>
          <p>Premium Lifestyle Products &copy; {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
