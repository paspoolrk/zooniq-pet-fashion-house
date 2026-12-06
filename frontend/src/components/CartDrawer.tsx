import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, MessageCircle, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { apiFetch } from '../api/client';
import { OrderDto } from '../types';

export function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQty, removeItem, clearCart, totalInr } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderDto | null>(null);

  if (!drawerOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const order = await apiFetch<OrderDto>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          shippingAddress,
          city,
          pincode,
          policyAccepted,
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        }),
      });
      setConfirmedOrder(order);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-espresso/50 backdrop-blur-sm no-print">
      <div className="w-full max-w-md bg-ivory h-full flex flex-col shadow-2xl border-l border-goldBurnished/30">
        <div className="px-6 py-4 bg-champagne border-b border-goldBurnished/30 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-emeraldRoyal">Your Atelier Bag</h2>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setDrawerOpen(false);
            }}
            className="p-1.5 rounded-full hover:bg-ivory"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedOrder ? (
            <div className="bg-champagne/70 border border-goldBurnished rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-emeraldRoyal">
                <CheckCircle2 className="w-6 h-6" />
                <h3 className="font-serif text-xl font-bold">Order Reserved!</h3>
              </div>
              <p className="text-sm">
                Order Number:{' '}
                <span className="font-mono font-bold text-emeraldRoyal">{confirmedOrder.orderNumber}</span>
              </p>
              <div className="text-sm bg-ivory p-3 rounded-xl border border-goldBurnished/30 space-y-1">
                <p><strong>Total:</strong> ₹{confirmedOrder.totalInr.toLocaleString('en-IN')}</p>
                <p><strong>₹0-Fee UPI ID:</strong> <span className="font-mono">{confirmedOrder.upiId}</span></p>
              </div>
              <a
                href={confirmedOrder.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emeraldRoyal text-ivory font-semibold hover:bg-emeraldRoyal/90 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                Complete on WhatsApp + UPI
              </a>
              <p className="text-xs text-espresso/70">
                Your order is saved in our system. Tap above to send your pre-filled order summary &amp; UPI screenshot on WhatsApp.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 text-espresso/60">
              <p className="font-serif text-lg mb-2">Your atelier bag is empty</p>
              <p className="text-sm">Explore our Utsav ethnic wear or tailored tuxedos.</p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex gap-3 p-3 rounded-xl bg-champagne/50 border border-goldBurnished/20"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{item.productName}</p>
                      <p className="text-xs text-espresso/70">
                        Size {item.size} · {item.color}
                      </p>
                      <p className="text-sm font-bold text-emeraldRoyal mt-1">
                        ₹{(item.priceInr * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="flex flex-col items-end justify-between">
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="text-espresso/40 hover:text-maroonRegal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="flex items-center gap-1.5 bg-ivory rounded-full px-2 py-0.5 border border-goldBurnished/30">
                        <button type="button" onClick={() => updateQty(item.variantId, item.quantity - 1)}>
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-semibold w-4 text-center">{item.quantity}</span>
                        <button type="button" onClick={() => updateQty(item.variantId, item.quantity + 1)}>
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleCheckout} className="space-y-3 pt-4 border-t border-goldBurnished/30">
                <div className="flex justify-between items-center text-base font-bold">
                  <span>Total (₹0 Gateway Fee)</span>
                  <span className="text-emeraldRoyal">₹{totalInr.toLocaleString('en-IN')}</span>
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-maroonRegal/10 border border-maroonRegal/30 text-maroonRegal text-xs">
                    {error}
                  </div>
                )}

                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-champagne/40 border border-goldBurnished/30"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone (e.g. 9876543210)"
                    className="w-full px-3 py-2 text-sm rounded-lg bg-champagne/40 border border-goldBurnished/30"
                  />
                  <input
                    required
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email"
                    className="w-full px-3 py-2 text-sm rounded-lg bg-champagne/40 border border-goldBurnished/30"
                  />
                </div>
                <input
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Delivery Address"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-champagne/40 border border-goldBurnished/30"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full px-3 py-2 text-sm rounded-lg bg-champagne/40 border border-goldBurnished/30"
                  />
                  <input
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Pincode"
                    className="w-full px-3 py-2 text-sm rounded-lg bg-champagne/40 border border-goldBurnished/30"
                  />
                </div>

                <label className="flex items-start gap-2 text-xs text-espresso/85 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    required
                    checked={policyAccepted}
                    onChange={(e) => setPolicyAccepted(e.target.checked)}
                    className="mt-0.5 accent-emeraldRoyal w-4 h-4 shrink-0"
                  />
                  <span>
                    I have checked my pet&apos;s measurements and agree to ZOONIQ&apos;s{' '}
                    <Link
                      to="/policies/returns"
                      onClick={() => setDrawerOpen(false)}
                      className="text-maroonRegal font-semibold underline"
                    >
                      No-Return &amp; Hygiene Policy
                    </Link>.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting || !policyAccepted}
                  className="w-full py-3 rounded-xl bg-emeraldRoyal text-ivory font-semibold text-sm hover:bg-emeraldRoyal/90 disabled:opacity-50 transition-colors"
                >
                  {submitting ? 'Reserving Order...' : 'Place Order & Pay via WhatsApp + UPI'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
