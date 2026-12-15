import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  LogOut,
  Plus,
  Minus,
  Trash2,
  Printer,
  MessageCircle,
  ZoomIn,
  X,
  Star,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { apiFetch, assetUrl, setAccessToken, tryRefreshToken } from '../api/client';
import {
  AdminKpis,
  Brand,
  ClothStyle,
  CustomOrderDto,
  OrderDto,
  Product,
  ReviewDto,
  StitchingStatus,
} from '../types';

type Tab = 'OVERVIEW' | 'PRODUCTS' | 'BRANDS' | 'STYLES' | 'BESPOKE' | 'ORDERS' | 'REVIEWS';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [authorized, setAuthorized] = useState(false);
  const [tab, setTab] = useState<Tab>('OVERVIEW');
  const [error, setError] = useState<string | null>(null);

  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [styles, setStyles] = useState<ClothStyle[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomOrderDto[]>([]);
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [reviews, setReviews] = useState<ReviewDto[]>([]);

  // Modals / previews
  const [zoomPhoto, setZoomPhoto] = useState<string | null>(null);
  const [printSlip, setPrintSlip] = useState<CustomOrderDto | null>(null);

  // Brand form
  const [brandName, setBrandName] = useState('');
  const [brandDesc, setBrandDesc] = useState('');

  // Style form
  const [styleName, setStyleName] = useState('');
  const [styleScope, setStyleScope] = useState<'DOG' | 'CAT' | 'BOTH'>('BOTH');
  const [styleEthnic, setStyleEthnic] = useState(false);
  const [styleDesc, setStyleDesc] = useState('');

  // Product form
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodSpecies, setProdSpecies] = useState<'DOG' | 'CAT' | 'BOTH'>('DOG');
  const [prodBrandId, setProdBrandId] = useState('');
  const [prodStyleId, setProdStyleId] = useState('');
  const [prodCollection, setProdCollection] = useState('Utsav Couture');
  const [prodOccasion, setProdOccasion] = useState('Diwali');
  const [prodClosure, setProdClosure] = useState('Silent Snaps');
  const [prodPrice, setProdPrice] = useState(2499);
  const [prodImage, setProdImage] = useState('/products/sherwani.jpg');
  const [prodEthnic, setProdEthnic] = useState(true);
  const [varSize, setVarSize] = useState('M');
  const [varColor, setVarColor] = useState('Royal Emerald');
  const [varSku, setVarSku] = useState('');
  const [varStock, setVarStock] = useState(5);

  const loadAll = useCallback(async () => {
    try {
      const [k, p, b, s, c, o, r] = await Promise.all([
        apiFetch<AdminKpis>('/api/admin/kpis'),
        apiFetch<Product[]>('/api/admin/products'),
        apiFetch<Brand[]>('/api/admin/brands'),
        apiFetch<ClothStyle[]>('/api/admin/cloth-styles'),
        apiFetch<CustomOrderDto[]>('/api/admin/custom-orders'),
        apiFetch<OrderDto[]>('/api/admin/orders'),
        apiFetch<ReviewDto[]>('/api/admin/reviews'),
      ]);
      setKpis(k);
      setProducts(p);
      setBrands(b);
      setStyles(s);
      setCustomOrders(c);
      setOrders(o);
      setReviews(r);
      if (!prodBrandId && b.length > 0) setProdBrandId(String(b[0].id));
      if (!prodStyleId && s.length > 0) setProdStyleId(String(s[0].id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data');
    }
  }, [prodBrandId, prodStyleId]);

  useEffect(() => {
    (async () => {
      try {
        await apiFetch('/api/auth/me');
        setAuthorized(true);
        await loadAll();
      } catch {
        const refreshed = await tryRefreshToken();
        if (refreshed) {
          setAuthorized(true);
          await loadAll();
        } else {
          navigate('/admin/login');
        }
      }
    })();
  }, [navigate, loadAll]);

  const handleLogout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on logout and clear local session
    } finally {
      setAccessToken(null);
      navigate('/admin/login');
    }
  };

  const handleAdjustStock = async (variantId: number, delta: number) => {
    setError(null);
    try {
      await apiFetch(`/api/admin/variants/${variantId}/stock?delta=${delta}`, { method: 'PATCH' });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stock adjustment failed');
    }
  };

  const handleCreateBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/brands', {
      method: 'POST',
      body: JSON.stringify({ name: brandName, description: brandDesc }),
    });
    setBrandName('');
    setBrandDesc('');
    await loadAll();
  };

  const handleDeleteBrand = async (id: number) => {
    await apiFetch(`/api/admin/brands/${id}`, { method: 'DELETE' });
    await loadAll();
  };

  const handleCreateStyle = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/cloth-styles', {
      method: 'POST',
      body: JSON.stringify({
        name: styleName,
        speciesScope: styleScope,
        ethnic: styleEthnic,
        description: styleDesc,
      }),
    });
    setStyleName('');
    setStyleDesc('');
    await loadAll();
  };

  const handleDeleteStyle = async (id: number) => {
    await apiFetch(`/api/admin/cloth-styles/${id}`, { method: 'DELETE' });
    await loadAll();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify({
        name: prodName,
        description: prodDesc,
        species: prodSpecies,
        brandId: Number(prodBrandId),
        clothStyleId: Number(prodStyleId),
        collectionName: prodCollection,
        occasion: prodOccasion,
        closureType: prodClosure,
        basePriceInr: Number(prodPrice),
        imageUrl: prodImage,
        ethnic: prodEthnic,
        variants: [
          {
            size: varSize,
            color: varColor,
            sku: varSku || `ZNQ-${Date.now().toString().slice(-5)}`,
            priceInr: Number(prodPrice),
            stockQty: Number(varStock),
            lowStockThreshold: 3,
          },
        ],
      }),
    });
    setProdName('');
    setProdDesc('');
    setVarSku('');
    await loadAll();
  };

  const handleUpdateCustomOrder = async (
    id: number,
    stitchingStatus: StitchingStatus,
    tailorNotes: string
  ) => {
    await apiFetch(`/api/admin/custom-orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ stitchingStatus, tailorNotes }),
    });
    await loadAll();
  };

  const handleUpdateStandardOrder = async (
    id: number,
    paymentStatus: OrderDto['paymentStatus'],
    orderStatus: OrderDto['orderStatus']
  ) => {
    await apiFetch(`/api/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ paymentStatus, orderStatus }),
    });
    await loadAll();
  };

  const handleToggleApproveReview = async (id: number) => {
    await apiFetch(`/api/admin/reviews/${id}/approve`, { method: 'PATCH' });
    await loadAll();
  };

  const handleToggleFeatureReview = async (id: number) => {
    await apiFetch(`/api/admin/reviews/${id}/feature`, { method: 'PATCH' });
    await loadAll();
  };

  const handleDeleteReview = async (id: number) => {
    await apiFetch(`/api/admin/reviews/${id}`, { method: 'DELETE' });
    await loadAll();
  };

  if (!authorized) return null;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-goldBurnished">
            ROLE_ADMIN · Atelier Control Room
          </p>
          <h1 className="font-serif text-3xl font-bold text-emeraldRoyal">
            ZOONIQ Management Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-champagne border border-goldBurnished/40 text-xs font-semibold hover:bg-maroonRegal hover:text-ivory transition-colors self-start"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-goldBurnished/30 pb-3 no-print">
        {(['OVERVIEW', 'PRODUCTS', 'BRANDS', 'STYLES', 'BESPOKE', 'ORDERS', 'REVIEWS'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              tab === t
                ? 'bg-emeraldRoyal text-ivory'
                : 'bg-champagne/70 text-espresso hover:bg-champagne'
            }`}
          >
            {t === 'BESPOKE'
              ? `Bespoke Stitching (${customOrders.length})`
              : t === 'REVIEWS'
                ? `Reviews & Testimonials (${reviews.length})`
                : t}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-maroonRegal/10 border border-maroonRegal/30 text-maroonRegal text-sm no-print">
          {error}
        </div>
      )}

      {/* OVERVIEW + LOW STOCK ALERTS */}
      {tab === 'OVERVIEW' && kpis && (
        <div className="space-y-6 no-print">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-5 rounded-2xl bg-emeraldRoyal text-ivory">
              <p className="text-xs opacity-75">Total Revenue</p>
              <p className="font-serif text-2xl font-bold text-goldBurnished mt-1">
                ₹{kpis.totalRevenueInr.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-champagne/70 border border-goldBurnished/30">
              <p className="text-xs text-espresso/70">Active Products</p>
              <p className="font-serif text-2xl font-bold text-emeraldRoyal mt-1">{kpis.totalProducts}</p>
            </div>
            <div className="p-5 rounded-2xl bg-champagne/70 border border-goldBurnished/30">
              <p className="text-xs text-espresso/70">Total Orders</p>
              <p className="font-serif text-2xl font-bold text-emeraldRoyal mt-1">{kpis.totalOrders}</p>
            </div>
            <div className="p-5 rounded-2xl bg-champagne/70 border border-goldBurnished/30">
              <p className="text-xs text-espresso/70">Pending Bespoke</p>
              <p className="font-serif text-2xl font-bold text-maroonRegal mt-1">{kpis.pendingBespokeOrders}</p>
            </div>
            <div className="p-5 rounded-2xl bg-maroonRegal/10 border border-maroonRegal/30">
              <p className="text-xs text-maroonRegal font-semibold">Low-Stock Alerts</p>
              <p className="font-serif text-2xl font-bold text-maroonRegal mt-1">{kpis.lowStockCount}</p>
            </div>
          </div>

          <div className="bg-champagne/60 border border-goldBurnished/30 rounded-2xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-maroonRegal flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Low-Stock &amp; Out-of-Stock Variants
            </h2>
            {kpis.lowStockAlerts.length === 0 ? (
              <p className="text-sm text-espresso/70">All product variants are well-stocked.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase text-espresso/60 border-b border-goldBurnished/30">
                    <tr>
                      <th className="py-2">Product</th>
                      <th>SKU</th>
                      <th>Variant</th>
                      <th>Stock</th>
                      <th className="text-right">Quick Restock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-goldBurnished/20">
                    {kpis.lowStockAlerts.map((a) => (
                      <tr key={a.variantId}>
                        <td className="py-2.5 font-medium">{a.productName}</td>
                        <td className="font-mono text-xs">{a.sku}</td>
                        <td>{a.size} · {a.color}</td>
                        <td>
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-maroonRegal/15 text-maroonRegal">
                            {a.stockQty} / min {a.lowStockThreshold}
                          </span>
                        </td>
                        <td className="text-right space-x-1">
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(a.variantId, 5)}
                            className="px-2.5 py-1 rounded-lg bg-emeraldRoyal text-ivory text-xs font-semibold"
                          >
                            +5
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRODUCTS & INVENTORY */}
      {tab === 'PRODUCTS' && (
        <div className="space-y-8 no-print">
          <form
            onSubmit={handleCreateProduct}
            className="bg-champagne/60 border border-goldBurnished/30 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-bold text-emeraldRoyal">Add New Garment</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                placeholder="Garment Name"
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
              <select
                value={prodBrandId}
                onChange={(e) => setProdBrandId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              >
                {brands.filter((b) => b.active).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <select
                value={prodStyleId}
                onChange={(e) => setProdStyleId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              >
                {styles.filter((s) => s.active).map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <select
                value={prodSpecies}
                onChange={(e) => setProdSpecies(e.target.value as 'DOG' | 'CAT' | 'BOTH')}
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              >
                <option value="DOG">DOG</option>
                <option value="CAT">CAT</option>
                <option value="BOTH">BOTH</option>
              </select>
              <input
                required
                value={prodCollection}
                onChange={(e) => setProdCollection(e.target.value)}
                placeholder="Collection"
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
              <input
                required
                value={prodOccasion}
                onChange={(e) => setProdOccasion(e.target.value)}
                placeholder="Occasion"
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
              <input
                required
                value={prodClosure}
                onChange={(e) => setProdClosure(e.target.value)}
                placeholder="Closure Type"
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <input
                type="number"
                min={100}
                required
                value={prodPrice}
                onChange={(e) => setProdPrice(Number(e.target.value))}
                placeholder="Price ₹"
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
              <input
                required
                value={varSize}
                onChange={(e) => setVarSize(e.target.value)}
                placeholder="Initial Size (M)"
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
              <input
                required
                value={varColor}
                onChange={(e) => setVarColor(e.target.value)}
                placeholder="Color"
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
              <input
                value={varSku}
                onChange={(e) => setVarSku(e.target.value)}
                placeholder="SKU (optional)"
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
              <input
                type="number"
                min={0}
                required
                value={varStock}
                onChange={(e) => setVarStock(Number(e.target.value))}
                placeholder="Stock Qty"
                className="px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
            </div>
            <input
              required
              value={prodImage}
              onChange={(e) => setProdImage(e.target.value)}
              placeholder="Image URL"
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
            />
            <textarea
              required
              value={prodDesc}
              onChange={(e) => setProdDesc(e.target.value)}
              placeholder="Description"
              rows={2}
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={prodEthnic}
                  onChange={(e) => setProdEthnic(e.target.checked)}
                />
                Indian Ethnic (Utsav)
              </label>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emeraldRoyal text-ivory text-xs font-semibold"
              >
                Create Product
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-champagne/40 border border-goldBurnished/30 rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold">{p.name}</h3>
                    <p className="text-xs text-espresso/70">
                      {p.brandName} · {p.clothStyleName} · {p.species} · {p.occasion}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-ivory border border-goldBurnished/30">
                    {p.active ? 'Active' : 'Archived'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {p.variants.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-ivory border border-goldBurnished/20 text-xs"
                    >
                      <div>
                        <p className="font-bold">Size {v.size} · {v.color}</p>
                        <p className="text-[11px] text-espresso/60">
                          ₹{v.priceInr} · Stock: <strong>{v.stockQty}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleAdjustStock(v.id, -1)}
                          className="p-1.5 rounded-lg bg-champagne hover:bg-maroonRegal hover:text-ivory"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustStock(v.id, 1)}
                          className="p-1.5 rounded-lg bg-champagne hover:bg-emeraldRoyal hover:text-ivory"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BRANDS */}
      {tab === 'BRANDS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print">
          <form
            onSubmit={handleCreateBrand}
            className="lg:col-span-4 bg-champagne/60 border border-goldBurnished/30 rounded-2xl p-6 space-y-3 self-start"
          >
            <h2 className="font-serif text-lg font-bold text-emeraldRoyal">Add Brand</h2>
            <input
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Brand Name"
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
            />
            <textarea
              value={brandDesc}
              onChange={(e) => setBrandDesc(e.target.value)}
              placeholder="Description"
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emeraldRoyal text-ivory text-xs font-semibold"
            >
              Add Brand
            </button>
          </form>

          <div className="lg:col-span-8 space-y-2">
            {brands.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between p-4 rounded-2xl bg-champagne/40 border border-goldBurnished/30"
              >
                <div>
                  <p className="font-semibold text-sm">
                    {b.name}{' '}
                    {!b.active && (
                      <span className="text-[11px] text-maroonRegal">(Soft-Deleted)</span>
                    )}
                  </p>
                  <p className="text-xs text-espresso/70">{b.description}</p>
                </div>
                {b.active && (
                  <button
                    type="button"
                    onClick={() => handleDeleteBrand(b.id)}
                    className="p-2 rounded-lg text-maroonRegal hover:bg-maroonRegal/10"
                    title="Soft-delete or remove brand"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CLOTH STYLES */}
      {tab === 'STYLES' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print">
          <form
            onSubmit={handleCreateStyle}
            className="lg:col-span-4 bg-champagne/60 border border-goldBurnished/30 rounded-2xl p-6 space-y-3 self-start"
          >
            <h2 className="font-serif text-lg font-bold text-emeraldRoyal">Add Cloth Style</h2>
            <input
              required
              value={styleName}
              onChange={(e) => setStyleName(e.target.value)}
              placeholder="Style Name (e.g. Anarkali)"
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
            />
            <select
              value={styleScope}
              onChange={(e) => setStyleScope(e.target.value as 'DOG' | 'CAT' | 'BOTH')}
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
            >
              <option value="BOTH">Dogs &amp; Cats</option>
              <option value="DOG">Dogs Only</option>
              <option value="CAT">Cats Only</option>
            </select>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={styleEthnic}
                onChange={(e) => setStyleEthnic(e.target.checked)}
              />
              Indian Ethnic (Utsav)
            </label>
            <textarea
              value={styleDesc}
              onChange={(e) => setStyleDesc(e.target.value)}
              placeholder="Description"
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emeraldRoyal text-ivory text-xs font-semibold"
            >
              Add Cloth Style
            </button>
          </form>

          <div className="lg:col-span-8 space-y-2">
            {styles.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between p-4 rounded-2xl bg-champagne/40 border border-goldBurnished/30"
              >
                <div>
                  <p className="font-semibold text-sm">
                    {s.name} · <span className="text-xs text-espresso/60">{s.speciesScope}</span>{' '}
                    {s.ethnic && (
                      <span className="text-[11px] text-maroonRegal font-bold">· Ethnic</span>
                    )}
                    {!s.active && (
                      <span className="text-[11px] text-maroonRegal"> (Soft-Deleted)</span>
                    )}
                  </p>
                  <p className="text-xs text-espresso/70">{s.description}</p>
                </div>
                {s.active && (
                  <button
                    type="button"
                    onClick={() => handleDeleteStyle(s.id)}
                    className="p-2 rounded-lg text-maroonRegal hover:bg-maroonRegal/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BESPOKE STITCHING BOARD */}
      {tab === 'BESPOKE' && (
        <div className="space-y-4 no-print">
          {customOrders.length === 0 ? (
            <p className="text-sm text-espresso/70">No bespoke stitching orders yet.</p>
          ) : (
            customOrders.map((co) => (
              <BespokeAdminCard
                key={co.id}
                order={co}
                onSave={handleUpdateCustomOrder}
                onZoom={(url) => setZoomPhoto(url)}
                onPrint={() => {
                  setPrintSlip(co);
                  setTimeout(() => window.print(), 100);
                }}
              />
            ))
          )}
        </div>
      )}

      {/* STANDARD ORDERS */}
      {tab === 'ORDERS' && (
        <div className="space-y-3 no-print">
          {orders.length === 0 ? (
            <p className="text-sm text-espresso/70">No standard orders yet.</p>
          ) : (
            orders.map((o) => (
              <div
                key={o.id}
                className="p-5 rounded-2xl bg-champagne/40 border border-goldBurnished/30 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-sm">
                  <p className="font-mono font-bold text-emeraldRoyal">{o.orderNumber}</p>
                  <p>
                    {o.customerName} ({o.customerPhone}) · {o.city} - {o.pincode}
                  </p>
                  <p className="text-xs text-espresso/70">
                    {o.items.map((i) => `${i.productName} (${i.size}) x${i.quantity}`).join(', ')} ·{' '}
                    <strong>₹{o.totalInr.toLocaleString('en-IN')}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={o.paymentStatus}
                    onChange={(e) =>
                      handleUpdateStandardOrder(
                        o.id,
                        e.target.value as OrderDto['paymentStatus'],
                        o.orderStatus
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-ivory border border-goldBurnished/30 text-xs font-semibold"
                  >
                    <option value="PENDING_UPI">PENDING_UPI</option>
                    <option value="PAID">PAID</option>
                    <option value="REFUND_PENDING">REFUND_PENDING</option>
                    <option value="REFUNDED">REFUNDED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                  <select
                    value={o.orderStatus}
                    onChange={(e) =>
                      handleUpdateStandardOrder(
                        o.id,
                        o.paymentStatus,
                        e.target.value as OrderDto['orderStatus']
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-ivory border border-goldBurnished/30 text-xs font-semibold"
                  >
                    {['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(
                      (st) => (
                        <option key={st} value={st}>{st}</option>
                      )
                    )}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* REVIEWS & TESTIMONIALS */}
      {tab === 'REVIEWS' && (
        <div className="space-y-3 no-print">
          {reviews.length === 0 ? (
            <p className="text-sm text-espresso/70">No customer reviews submitted yet.</p>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="p-5 rounded-2xl bg-champagne/40 border border-goldBurnished/30 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emeraldRoyal">{r.orderNumber}</span>
                    <span className="inline-flex items-center gap-0.5 text-goldBurnished">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-goldBurnished" />
                      ))}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-ivory border border-goldBurnished/30">
                      {r.fitFeedback}
                    </span>
                  </div>
                  <p className="font-semibold">
                    {r.customerName} · {r.petName} ({r.breedName}) — <span className="text-emeraldRoyal">{r.productName}</span>
                  </p>
                  <p className="text-xs text-espresso/80">&ldquo;{r.comment}&rdquo;</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleApproveReview(r.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                      r.approved
                        ? 'bg-emeraldRoyal text-ivory border-emeraldRoyal'
                        : 'bg-ivory text-espresso border-goldBurnished/40'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {r.approved ? 'Approved' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFeatureReview(r.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                      r.featuredTestimonial
                        ? 'bg-maroonRegal text-ivory border-maroonRegal'
                        : 'bg-ivory text-espresso border-goldBurnished/40'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {r.featuredTestimonial ? 'Featured' : 'Feature on Home'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(r.id)}
                    className="p-2 rounded-xl text-maroonRegal hover:bg-maroonRegal/10"
                    title="Delete review"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Zoom Photo Modal */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-50 bg-espresso/80 flex items-center justify-center p-4 no-print"
          onClick={() => setZoomPhoto(null)}
        >
          <div className="relative max-w-2xl w-full bg-ivory p-3 rounded-2xl">
            <button
              type="button"
              onClick={() => setZoomPhoto(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-ivory shadow"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={zoomPhoto} alt="Zoomed bespoke reference" className="w-full rounded-xl" />
          </div>
        </div>
      )}

      {/* Printable Tailoring Slip */}
      {printSlip && (
        <section className="hidden print:block p-8 border-2 border-espresso space-y-4">
          <div className="flex justify-between border-b pb-3">
            <div>
              <h1 className="font-serif text-2xl font-bold">ZOONIQ — TAILORING SLIP</h1>
              <p className="text-xs">Ticket: {printSlip.ticketNumber}</p>
            </div>
            <p className="text-sm font-bold">Status: {printSlip.stitchingStatus}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <p><strong>Customer:</strong> {printSlip.customerName} ({printSlip.customerPhone})</p>
            <p><strong>Pet:</strong> {printSlip.petName} — {printSlip.breed} ({printSlip.species})</p>
            <p><strong>Style:</strong> {printSlip.clothStyleName}</p>
            <p><strong>Morphology Cut:</strong> {printSlip.morphologyCut} (Size {printSlip.preferredSize})</p>
            <p><strong>Neck / Chest / Back:</strong> {printSlip.neckCm} / {printSlip.chestCm} / {printSlip.backLengthCm} cm</p>
            <p><strong>Embroidery:</strong> {printSlip.embroideryText || 'None'}</p>
            <p><strong>Fabric &amp; Palette:</strong> {printSlip.fabricColorPreference}</p>
            <p><strong>Occasion:</strong> {printSlip.occasion}</p>
          </div>
          {printSlip.tailorNotes && (
            <p className="text-sm border-t pt-3"><strong>Tailor Notes:</strong> {printSlip.tailorNotes}</p>
          )}
        </section>
      )}
    </main>
  );
}

function BespokeAdminCard({
  order,
  onSave,
  onZoom,
  onPrint,
}: {
  order: CustomOrderDto;
  onSave: (id: number, status: StitchingStatus, notes: string) => Promise<void>;
  onZoom: (url: string) => void;
  onPrint: () => void;
}) {
  const [status, setStatus] = useState<StitchingStatus>(order.stitchingStatus);
  const [notes, setNotes] = useState(order.tailorNotes || '');
  const [saving, setSaving] = useState(false);

  return (
    <div className="p-5 rounded-2xl bg-champagne/40 border border-goldBurnished/30 space-y-4">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-maroonRegal">{order.ticketNumber}</span>
            <span className="px-2 py-0.5 rounded-full bg-emeraldRoyal/10 text-emeraldRoyal text-xs font-semibold">
              {order.clothStyleName}
            </span>
          </div>
          <p>
            <strong>{order.petName}</strong> ({order.breed} · {order.morphologyCut} · Size {order.preferredSize})
          </p>
          <p className="text-xs text-espresso/75">
            Measurements: Neck {order.neckCm} cm · Chest {order.chestCm} cm · Back {order.backLengthCm} cm
          </p>
          <p className="text-xs text-espresso/75">
            Palette: {order.fabricColorPreference} · Embroidery: {order.embroideryText || 'None'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {order.referencePhotoUrl && (
            <button
              type="button"
              onClick={() => onZoom(assetUrl(order.referencePhotoUrl))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-ivory border border-goldBurnished/30 text-xs font-semibold"
            >
              <ZoomIn className="w-3.5 h-3.5" /> Photo
            </button>
          )}
          <a
            href={order.whatsappCustomerUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emeraldRoyal text-ivory text-xs font-semibold"
          >
            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Customer
          </a>
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-champagne border border-goldBurnished/40 text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5" /> Print Tailoring Slip
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-goldBurnished/20">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as StitchingStatus)}
          className="md:col-span-4 px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-xs font-semibold"
        >
          <option value="PENDING_REVIEW">PENDING_REVIEW</option>
          <option value="FABRIC_CUTTING">FABRIC_CUTTING</option>
          <option value="EMBROIDERY">EMBROIDERY</option>
          <option value="STITCHING">STITCHING</option>
          <option value="READY_TO_SHIP">READY_TO_SHIP</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Internal tailor notes..."
          className="md:col-span-6 px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30 text-xs"
        />
        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            await onSave(order.id, status, notes);
            setSaving(false);
          }}
          className="md:col-span-2 py-2 rounded-xl bg-maroonRegal text-ivory text-xs font-semibold"
        >
          {saving ? 'Saving...' : 'Update'}
        </button>
      </div>
    </div>
  );
}
