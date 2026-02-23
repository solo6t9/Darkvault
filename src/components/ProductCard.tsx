import { motion } from "framer-motion";
import { ShoppingCart, Zap } from "lucide-react";
import { addToCart } from "@/lib/cart";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  category: string;
}

export function ProductCard({ id, name, price, image_url, category }: ProductCardProps) {
  const navigate = useNavigate();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({ id, name, price, image_url });
    window.dispatchEvent(new Event('cart-updated'));
    toast.success(`${name} added to cart`);
  };

  const handleOrderNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({ id, name, price, image_url });
    window.dispatchEvent(new Event('cart-updated'));
    navigate('/checkout');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="group bg-card rounded-lg overflow-hidden border border-border hover:border-muted-foreground/30 transition-all duration-300"
    >
      <div className="aspect-square bg-secondary overflow-hidden">
        {image_url ? (
          <img src={image_url} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <span className="text-4xl">🖤</span>
          </div>
        )}
      </div>
      <div className="p-4 space-y-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">{category}</p>
        <h3 className="font-display font-semibold text-foreground truncate">{name}</h3>
        <p className="text-lg font-bold text-foreground">৳{price.toLocaleString()}</p>
        <div className="flex gap-2">
          <button
            onClick={handleAddToCart}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-muted transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            Add
          </button>
          <button
            onClick={handleOrderNow}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-foreground text-background rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Zap className="w-4 h-4" />
            Order
          </button>
        </div>
      </div>
    </motion.div>
  );
}
