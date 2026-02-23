import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminVerify, adminLogout, getAdminProducts, createProduct, updateProduct, deleteProduct, getAdminOrders, updateOrderStatus, uploadProductImage } from "@/lib/admin-api";
import { Package, ShoppingBag, LogOut, Plus, Trash2, Edit, Image, Star, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const AdminDashboard = () => {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [orderFilter, setOrderFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', category: 'perfume', is_best_seller: false, image_url: '' });
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    adminVerify().then(valid => {
      if (!valid) { navigate('/admin/login'); return; }
      setAuthed(true);
      setChecking(false);
    });
  }, []);

  useEffect(() => {
    if (!authed) return;
    loadProducts();
    loadOrders();
  }, [authed]);

  const loadProducts = async () => {
    try { setProducts(await getAdminProducts()); } catch (e: any) { toast.error(e.message); }
  };

  const loadOrders = async () => {
    try { setOrders(await getAdminOrders(orderFilter)); } catch (e: any) { toast.error(e.message); }
  };

  useEffect(() => { if (authed) loadOrders(); }, [orderFilter]);

  const handleLogout = async () => {
    await adminLogout();
    navigate('/admin/login');
  };

  const openCreate = () => {
    setEditingProduct(null);
    setForm({ name: '', description: '', price: '', category: 'perfume', is_best_seller: false, image_url: '' });
    setShowForm(true);
  };

  const openEdit = (p: any) => {
    setEditingProduct(p);
    setForm({ name: p.name, description: p.description || '', price: String(p.price), category: p.category, is_best_seller: p.is_best_seller, image_url: p.image_url || '' });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) { toast.error("Name and price required"); return; }
    try {
      const payload = { name: form.name.trim(), description: form.description.trim() || null, price: parseFloat(form.price), category: form.category, is_best_seller: form.is_best_seller, image_url: form.image_url || null };
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        toast.success("Product updated");
      } else {
        await createProduct(payload);
        toast.success("Product created");
      }
      setShowForm(false);
      loadProducts();
    } catch (e: any) { toast.error(e.message); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try { await deleteProduct(id); toast.success("Deleted"); loadProducts(); } catch (e: any) { toast.error(e.message); }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadProductImage(file);
      setForm({ ...form, image_url: url });
      toast.success("Image uploaded");
    } catch (e: any) { toast.error(e.message); }
    setUploading(false);
  };

  const handleStatusChange = async (orderId: string, status: string) => {
    try { await updateOrderStatus(orderId, status); toast.success("Status updated"); loadOrders(); } catch (e: any) { toast.error(e.message); }
  };

  if (checking) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Checking access...</div>;

  const inputClass = "w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-muted-foreground transition-colors text-sm";
  const statuses = ['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-4">
        <h1 className="font-display text-lg font-bold gradient-silver">DARK VAULT ADMIN</h1>
        <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </header>

      <div className="pt-20 pb-10 container mx-auto px-4">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('products')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'products' ? 'bg-foreground text-background' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
          >
            <Package className="w-4 h-4" /> Products ({products.length})
          </button>
          <button
            onClick={() => setTab('orders')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'orders' ? 'bg-foreground text-background' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
          >
            <ShoppingBag className="w-4 h-4" /> Orders ({orders.length})
          </button>
        </div>

        {/* Products Tab */}
        {tab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-xl font-bold text-foreground">Products</h2>
              <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium">
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            <div className="space-y-2">
              {products.map(p => (
                <div key={p.id} className="flex items-center gap-4 p-4 bg-card rounded-lg border border-border">
                  <div className="w-14 h-14 bg-secondary rounded-md overflow-hidden flex-shrink-0">
                    {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg">🖤</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground truncate">{p.name}</h3>
                      {p.is_best_seller && <Star className="w-4 h-4 text-gold fill-current" />}
                    </div>
                    <p className="text-sm text-muted-foreground">{p.category} · ৳{p.price}</p>
                  </div>
                  <button onClick={() => openEdit(p)} className="p-2 text-muted-foreground hover:text-foreground"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(p.id)} className="p-2 text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
              {products.length === 0 && <p className="text-center text-muted-foreground py-10">No products yet. Add your first product!</p>}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {tab === 'orders' && (
          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-4">Orders</h2>
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              {statuses.map(s => (
                <button
                  key={s}
                  onClick={() => setOrderFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-colors ${orderFilter === s ? 'bg-foreground text-background' : 'bg-secondary text-muted-foreground'}`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              {orders.map((o: any) => (
                <div key={o.id} className="p-4 bg-card rounded-lg border border-border space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-foreground">{o.customer_name}</h3>
                      <p className="text-xs text-muted-foreground">{o.address_city}{o.address_area ? `, ${o.address_area}` : ''}</p>
                    </div>
                    <span className="text-lg font-bold text-foreground">৳{o.total?.toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <p>Payment: {o.payment_method === 'bkash' ? `bKash (${o.bkash_number || 'N/A'})` : 'Cash on Delivery'}</p>
                    <p>Items: {Array.isArray(o.items) ? o.items.map((i: any) => `${i.name} x${i.quantity}`).join(', ') : 'N/A'}</p>
                    <p>Date: {new Date(o.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-muted-foreground">Status:</label>
                    <select
                      value={o.status}
                      onChange={e => handleStatusChange(o.id, e.target.value)}
                      className="px-2 py-1 bg-secondary border border-border rounded text-xs text-foreground"
                    >
                      {statuses.filter(s => s !== 'all').map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
              {orders.length === 0 && <p className="text-center text-muted-foreground py-10">No orders found.</p>}
            </div>
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-card border border-border rounded-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center">
                <h3 className="font-display text-lg font-bold text-foreground">{editingProduct ? 'Edit Product' : 'Add Product'}</h3>
                <button onClick={() => setShowForm(false)} className="p-1 text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Product name" required maxLength={200} />
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className={`${inputClass} h-20 resize-none`} placeholder="Description (optional)" maxLength={500} />
                <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className={inputClass} placeholder="Price (৳)" required min="0" step="0.01" />
                
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className={inputClass}>
                  <option value="perfume">Perfume</option>
                  <option value="watches">Watches</option>
                  <option value="vape">Vape</option>
                </select>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={form.is_best_seller} onChange={e => setForm({ ...form, is_best_seller: e.target.checked })} className="w-4 h-4 rounded" />
                  <span className="text-sm text-foreground flex items-center gap-1"><Star className="w-4 h-4 text-gold" /> Best Seller</span>
                </label>

                <div>
                  <label className="flex items-center gap-2 px-4 py-3 bg-secondary border border-border rounded-lg cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <Image className="w-4 h-4" />
                    {uploading ? 'Uploading...' : 'Upload Image'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                  </label>
                  {form.image_url && (
                    <div className="mt-2 relative w-20 h-20 rounded-md overflow-hidden">
                      <img src={form.image_url} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <button type="submit" className="w-full py-3 bg-foreground text-background rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity">
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
