import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-secondary/20" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-muted/20 blur-[120px]" />

      <div className="relative z-10 container mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl mx-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-secondary/50 text-sm text-muted-foreground mb-8"
          >
            <Sparkles className="w-4 h-4" />
            Premium Lifestyle Collection
          </motion.div>

          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6">
            <span className="gradient-silver">DARK</span>
            <br />
            <span className="text-foreground">VAULT</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto mb-10">
            Curated premium lifestyle products for the new generation.
            Perfume. Watches. Vape.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/category/perfume"
              className="inline-flex items-center gap-2 px-8 py-3 bg-foreground text-background rounded-lg font-display font-semibold text-sm tracking-wide hover:opacity-90 transition-opacity"
            >
              Shop Now
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/category/watches"
              className="inline-flex items-center gap-2 px-8 py-3 border border-border rounded-lg text-foreground font-display font-semibold text-sm tracking-wide hover:bg-secondary transition-colors"
            >
              Explore Collection
            </Link>
          </div>
        </motion.div>

        {/* Category cards */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto"
        >
          {[
            { name: "Perfume", emoji: "🖤", path: "/category/perfume" },
            { name: "Watches", emoji: "⌚", path: "/category/watches" },
            { name: "Vape", emoji: "💨", path: "/category/vape" },
          ].map((cat, i) => (
            <Link
              key={cat.name}
              to={cat.path}
              className="group glass glass-hover rounded-xl p-6 text-center transition-all duration-300"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 + i * 0.1 }}
              >
                <span className="text-3xl mb-3 block">{cat.emoji}</span>
                <span className="font-display font-semibold text-sm tracking-wider text-foreground">{cat.name}</span>
              </motion.div>
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
