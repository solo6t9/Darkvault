import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { getCart, getCartTotal, clearCart, CartItem } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle } from "lucide-react";

const CheckoutPage = () => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    city: "",
    houseNo: "",
    roadNo: "",
    area: "",
    paymentMethod: "cod" as "cod" | "bkash",
    bkashNumber: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const cart = getCart();
    if (cart.length === 0 && !success) navigate('/cart');
    setItems(cart);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.city.trim()) {
      toast.error("Please fill in required fields");
      return;
    }
    if (form.paymentMethod === 'bkash' && !form.bkashNumber.trim()) {
      toast.error("Please enter your bKash number");
      return;
    }

    setLoading(true);
    try {
      const orderItems = items.map(i => ({
        id: i.id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
      }));

      const { error } = await supabase.from('orders').insert({
        customer_name: form.customerName.trim(),
        address_city: form.city.trim(),
        address_house_no: form.houseNo.trim() || null,
        address_road_no: form.roadNo.trim() || null,
        address_area: form.area.trim() || null,
        payment_method: form.paymentMethod,
        bkash_number: form.paymentMethod === 'bkash' ? form.bkashNumber.trim() : null,
        items: orderItems,
        total: getCartTotal(items),
        status: 'pending',
      } as any);

      if (error) throw error;

      clearCart();
      window.dispatchEvent(new Event('cart-updated'));
      setSuccess(true);
    } catch (err: any) {
      toast.error("Failed to place order: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-20 flex items-center justify-center">
          <div className="text-center max-w-md mx-auto px-4">
            <CheckCircle className="w-20 h-20 mx-auto text-foreground mb-6" />
            <h1 className="font-display text-3xl font-bold text-foreground mb-4">Order Placed!</h1>
            <p className="text-muted-foreground mb-8">Thank you for your order. We'll process it shortly.</p>
            <button onClick={() => navigate('/')} className="px-8 py-3 bg-foreground text-background rounded-lg font-semibold text-sm">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputClass = "w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-muted-foreground transition-colors";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-lg">
          <h1 className="font-display text-3xl font-bold gradient-silver mb-8">Checkout</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Full Name *</label>
              <input
                type="text"
                value={form.customerName}
                onChange={e => setForm({ ...form, customerName: e.target.value })}
                className={inputClass}
                placeholder="Your full name"
                required
                maxLength={100}
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">City *</label>
              <input
                type="text"
                value={form.city}
                onChange={e => setForm({ ...form, city: e.target.value })}
                className={inputClass}
                placeholder="City name"
                required
                maxLength={100}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">House No</label>
                <input
                  type="text"
                  value={form.houseNo}
                  onChange={e => setForm({ ...form, houseNo: e.target.value })}
                  className={inputClass}
                  maxLength={50}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Road No</label>
                <input
                  type="text"
                  value={form.roadNo}
                  onChange={e => setForm({ ...form, roadNo: e.target.value })}
                  className={inputClass}
                  maxLength={50}
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Sector / Area</label>
              <input
                type="text"
                value={form.area}
                onChange={e => setForm({ ...form, area: e.target.value })}
                className={inputClass}
                maxLength={100}
              />
            </div>

            <div className="pt-4">
              <label className="text-sm text-muted-foreground mb-3 block">Payment Method</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'cod' })}
                  className={`p-4 rounded-lg border text-center transition-all ${
                    form.paymentMethod === 'cod'
                      ? 'border-foreground bg-secondary text-foreground'
                      : 'border-border text-muted-foreground hover:border-muted-foreground'
                  }`}
                >
                  <p className="font-semibold text-sm">Cash on Delivery</p>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'bkash' })}
                  className={`p-4 rounded-lg border text-center transition-all ${
                    form.paymentMethod === 'bkash'
                      ? 'border-foreground bg-secondary text-foreground'
                      : 'border-border text-muted-foreground hover:border-muted-foreground'
                  }`}
                >
                  <p className="font-semibold text-sm">bKash</p>
                </button>
              </div>
            </div>

            {form.paymentMethod === 'bkash' && (
              <div className="space-y-3 p-4 bg-card rounded-lg border border-border">
                <p className="text-sm text-muted-foreground">
                  Send payment to: <span className="font-bold text-foreground">+8801759-456740</span>
                </p>
                <input
                  type="tel"
                  value={form.bkashNumber}
                  onChange={e => setForm({ ...form, bkashNumber: e.target.value })}
                  className={inputClass}
                  placeholder="Your bKash sender number"
                  maxLength={20}
                />
              </div>
            )}

            <div className="p-4 bg-card rounded-lg border border-border">
              <div className="flex justify-between mb-2 text-sm">
                <span className="text-muted-foreground">{items.length} item(s)</span>
                <span className="font-bold text-foreground">৳{getCartTotal(items).toLocaleString()}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-foreground text-background rounded-lg font-display font-semibold text-sm tracking-wide hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
