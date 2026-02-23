import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { getCart, removeFromCart, updateQuantity, getCartTotal, CartItem } from "@/lib/cart";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CartPage = () => {
  const [items, setItems] = useState<CartItem[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setItems(getCart());
  }, []);

  const dispatch = () => window.dispatchEvent(new Event('cart-updated'));

  const handleRemove = (id: string) => {
    setItems(removeFromCart(id));
    dispatch();
  };

  const handleQty = (id: string, qty: number) => {
    setItems(updateQuantity(id, qty));
    dispatch();
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <h1 className="font-display text-3xl font-bold gradient-silver mb-8">Your Cart</h1>

          {items.length === 0 ? (
            <div className="text-center py-20">
              <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">Your cart is empty</p>
              <Link to="/" className="inline-flex px-6 py-2 bg-foreground text-background rounded-lg font-medium text-sm">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <>
              <AnimatePresence>
                {items.map(item => (
                  <motion.div
                    key={item.id}
                    layout
                    exit={{ opacity: 0, x: -100 }}
                    className="flex items-center gap-4 p-4 bg-card rounded-lg border border-border mb-3"
                  >
                    <div className="w-16 h-16 bg-secondary rounded-md overflow-hidden flex-shrink-0">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">🖤</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">৳{item.price.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleQty(item.id, item.quantity - 1)} className="p-1 bg-secondary rounded">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => handleQty(item.id, item.quantity + 1)} className="p-1 bg-secondary rounded">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="font-bold text-foreground w-20 text-right">৳{(item.price * item.quantity).toLocaleString()}</p>
                    <button onClick={() => handleRemove(item.id)} className="p-2 text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>

              <div className="mt-6 p-4 bg-card rounded-lg border border-border">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-muted-foreground">Total</span>
                  <span className="text-2xl font-display font-bold text-foreground">৳{getCartTotal(items).toLocaleString()}</span>
                </div>
                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full py-3 bg-foreground text-background rounded-lg font-display font-semibold text-sm tracking-wide hover:opacity-90 transition-opacity"
                >
                  Proceed to Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartPage;
