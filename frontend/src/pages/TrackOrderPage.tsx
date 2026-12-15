import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, PackageCheck, Scissors, Star, Upload, CheckCircle2, XCircle } from 'lucide-react';
import { apiFetch } from '../api/client';
import { CustomOrderDto, FitFeedback, OrderDto, ReviewDto } from '../types';
import { SeoHead } from '../components/SeoHead';

const STANDARD_STEPS = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];
const BESPOKE_STEPS = ['PENDING_REVIEW', 'FABRIC_CUTTING', 'EMBROIDERY', 'STITCHING', 'READY_TO_SHIP'];

export function TrackOrderPage() {
  const [mode, setMode] = useState<'STANDARD' | 'BESPOKE'>('STANDARD');
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderDto | null>(null);
  const [customOrder, setCustomOrder] = useState<CustomOrderDto | null>(null);
  const [loading, setLoading] = useState(false);

  // Delivered order review form state
  const [reviewProductId, setReviewProductId] = useState<number>(0);
  const [petName, setPetName] = useState('');
  const [breedName, setBreedName] = useState('');
  const [rating, setRating] = useState(5);
  const [fitFeedback, setFitFeedback] = useState<FitFeedback>('TRUE_TO_SIZE');
  const [comment, setComment] = useState('');
  const [petPhoto, setPetPhoto] = useState<File | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSubmitted, setReviewSubmitted] = useState<ReviewDto | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Cancellation state
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setCustomOrder(null);
    setReviewSubmitted(null);
    setReviewError(null);
    setLoading(true);
    try {
      if (mode === 'STANDARD') {
        const res = await apiFetch<OrderDto>(
          `/api/orders/track?orderNumber=${encodeURIComponent(code)}&phone=${encodeURIComponent(phone)}`
        );
        setOrder(res);
        if (res.items.length > 0) {
          setReviewProductId(res.items[0].productId);
        }
      } else {
        const res = await apiFetch<CustomOrderDto>(
          `/api/custom-orders/track?ticketNumber=${encodeURIComponent(code)}&phone=${encodeURIComponent(phone)}`
        );
        setCustomOrder(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order not found');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setReviewError(null);
    setSubmittingReview(true);
    try {
      const formData = new FormData();
      const payload = {
        orderNumber: order.orderNumber,
        whatsappPhone: phone,
        productId: Number(reviewProductId),
        petName,
        breedName,
        rating,
        fitFeedback,
        comment,
      };
      formData.append(
        'review',
        new Blob([JSON.stringify(payload)], { type: 'application/json' })
      );
      if (petPhoto) {
        formData.append('photo', petPhoto);
      }
      const created = await apiFetch<ReviewDto>('/api/reviews', {
        method: 'POST',
        body: formData,
      });
      setReviewSubmitted(created);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    setCancelError(null);
    setCancelling(true);
    try {
      const updated = await apiFetch<OrderDto>('/api/orders/cancel', {
        method: 'POST',
        body: JSON.stringify({
          orderNumber: order.orderNumber,
          phone,
          reason: cancelReason,
        }),
      });
      setOrder(updated);
      setCancelReason('');
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : 'Unable to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  const handleCancelCustomOrder = async () => {
    if (!customOrder) return;
    setCancelError(null);
    setCancelling(true);
    try {
      const updated = await apiFetch<CustomOrderDto>('/api/custom-orders/cancel', {
        method: 'POST',
        body: JSON.stringify({
          ticketNumber: customOrder.ticketNumber,
          phone,
          reason: cancelReason,
        }),
      });
      setCustomOrder(updated);
      setCancelReason('');
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : 'Unable to cancel bespoke ticket');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Track Order | ZOONIQ — PET FASHION HOUSE"
        description="Track your ZOONIQ order or bespoke stitching ticket milestones."
        canonicalPath="/track-order"
      />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-emeraldRoyal">
            Track Your Atelier Order
          </h1>
          <p className="text-sm text-espresso/75">
            Check live stitching milestones or shipping status with your order/ticket number and phone.
          </p>
        </div>

        <div className="flex justify-center">
          <div className="inline-flex rounded-full bg-champagne p-1 border border-goldBurnished/30">
            <button
              type="button"
              onClick={() => setMode('STANDARD')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                mode === 'STANDARD' ? 'bg-emeraldRoyal text-ivory' : 'text-espresso/70'
              }`}
            >
              Standard Order (ZNQ-YYYY-XXXX)
            </button>
            <button
              type="button"
              onClick={() => setMode('BESPOKE')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                mode === 'BESPOKE' ? 'bg-maroonRegal text-ivory' : 'text-espresso/70'
              }`}
            >
              Bespoke Ticket (ZNQ-BSP-...)
            </button>
          </div>
        </div>

        <form
          onSubmit={handleTrack}
          className="bg-champagne/60 border border-goldBurnished/30 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={mode === 'STANDARD' ? 'ZNQ-2026-1001' : 'ZNQ-BSP-2026-1234'}
            className="px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
          />
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number"
            className="px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-emeraldRoyal text-ivory text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-maroonRegal/10 border border-maroonRegal/30 text-maroonRegal text-sm text-center">
            {error}
          </div>
        )}

        {order && (
          <div className="space-y-6">
            <div className="bg-champagne/60 border border-goldBurnished/40 rounded-3xl p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emeraldRoyal">
                  <PackageCheck className="w-5 h-5" />
                  <h2 className="font-serif text-xl font-bold">{order.orderNumber}</h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-emeraldRoyal text-ivory text-xs font-semibold">
                  {order.orderStatus}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {STANDARD_STEPS.map((step, idx) => {
                  const activeIdx = STANDARD_STEPS.indexOf(order.orderStatus);
                  const done = activeIdx >= idx;
                  return (
                    <div
                      key={step}
                      className={`p-2 rounded-xl text-center text-[10px] font-bold ${
                        done ? 'bg-emeraldRoyal text-ivory' : 'bg-ivory text-espresso/40 border border-goldBurnished/20'
                      }`}
                    >
                      {step}
                    </div>
                  );
                })}
              </div>

              <div className="text-sm space-y-1">
                <p><strong>Customer:</strong> {order.customerName} · {order.city}</p>
                <p><strong>Total:</strong> ₹{order.totalInr.toLocaleString('en-IN')} ({order.paymentStatus})</p>
              </div>

              {cancelError && (
                <div className="p-3 rounded-xl bg-maroonRegal/10 border border-maroonRegal/30 text-maroonRegal text-xs">
                  {cancelError}
                </div>
              )}

              {order.orderStatus === 'CANCELLED' ? (
                <div className="p-4 rounded-2xl bg-maroonRegal/10 border border-maroonRegal/30 text-xs text-maroonRegal space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <XCircle className="w-4 h-4" /> Order Cancelled
                  </p>
                  {order.cancellationReason && <p>Reason: {order.cancellationReason}</p>}
                  <p>If already paid via UPI, your refund is processed within 5–7 business days to your original UPI ID.</p>
                </div>
              ) : order.cancellable ? (
                <div className="p-4 rounded-2xl bg-ivory border border-goldBurnished/40 space-y-3">
                  <p className="text-xs text-espresso/80">
                    Eligible for free self-service cancellation (within 2 hours of placing, before packing).
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Optional cancellation reason (e.g. wrong size)"
                      className="flex-1 px-3 py-2 rounded-xl bg-champagne/40 border border-goldBurnished/30 text-xs"
                    />
                    <button
                      type="button"
                      disabled={cancelling}
                      onClick={handleCancelOrder}
                      className="px-4 py-2 rounded-xl bg-maroonRegal text-ivory text-xs font-semibold hover:bg-maroonRegal/90 disabled:opacity-50"
                    >
                      {cancelling ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-espresso/70">
                  Online cancellation is closed once an order is packed/shipped or past the 2-hour window. See our{' '}
                  <Link to="/policies/returns" className="text-maroonRegal font-semibold underline">
                    Return &amp; Cancellation Policy
                  </Link>.
                </p>
              )}
            </div>

            {order.orderStatus === 'DELIVERED' && (
              <section className="bg-ivory border-2 border-goldBurnished/50 rounded-3xl p-6 space-y-4">
                <h3 className="font-serif text-2xl font-bold text-emeraldRoyal">
                  Rate Your Order &amp; Share a Testimonial
                </h3>
                {reviewSubmitted ? (
                  <div className="p-4 rounded-2xl bg-emeraldRoyal/10 border border-emeraldRoyal/25 text-emeraldRoyal text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>
                      Thank you! Your verified review for <strong>{reviewSubmitted.productName}</strong> has been submitted for atelier approval.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    {reviewError && (
                      <div className="p-3 rounded-xl bg-maroonRegal/10 border border-maroonRegal/30 text-maroonRegal text-xs">
                        {reviewError}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold uppercase text-espresso/70 mb-1">
                        Select Garment
                      </label>
                      <select
                        value={reviewProductId}
                        onChange={(e) => setReviewProductId(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-champagne/40 border border-goldBurnished/30 text-sm"
                      >
                        {order.items.map((item) => (
                          <option key={item.id} value={item.productId}>
                            {item.productName} (Size {item.size})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        value={petName}
                        onChange={(e) => setPetName(e.target.value)}
                        placeholder="Pet's Name (e.g. Simba)"
                        className="px-3.5 py-2.5 rounded-xl bg-champagne/40 border border-goldBurnished/30 text-sm"
                      />
                      <input
                        required
                        value={breedName}
                        onChange={(e) => setBreedName(e.target.value)}
                        placeholder="Breed (e.g. Golden Retriever)"
                        className="px-3.5 py-2.5 rounded-xl bg-champagne/40 border border-goldBurnished/30 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="block text-xs font-semibold uppercase text-espresso/70 mb-1">
                          Rating
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setRating(n)}
                              aria-label={`Rate ${n} stars`}
                              className="p-1"
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  n <= rating ? 'text-goldBurnished fill-goldBurnished' : 'text-espresso/25'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-semibold uppercase text-espresso/70 mb-1">
                          Fit Feedback
                        </span>
                        <select
                          value={fitFeedback}
                          onChange={(e) => setFitFeedback(e.target.value as FitFeedback)}
                          className="px-3.5 py-2 rounded-xl bg-champagne/40 border border-goldBurnished/30 text-sm"
                        >
                          <option value="RUNS_SMALL">Runs Small</option>
                          <option value="TRUE_TO_SIZE">True to Size</option>
                          <option value="RUNS_LARGE">Runs Large</option>
                        </select>
                      </div>
                    </div>

                    <textarea
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="How did your pet look and feel in this outfit?"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-champagne/40 border border-goldBurnished/30 text-sm"
                    />

                    <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-goldBurnished/50 bg-champagne/30 cursor-pointer text-xs">
                      <Upload className="w-4 h-4 text-emeraldRoyal" />
                      <span>{petPhoto ? petPhoto.name : 'Upload optional pet photo (JPEG/PNG/WebP, max 5 MB)'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => setPetPhoto(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="w-full py-3 rounded-xl bg-emeraldRoyal text-ivory font-semibold text-sm hover:bg-emeraldRoyal/90 disabled:opacity-50"
                    >
                      {submittingReview ? 'Submitting Review...' : 'Submit Verified Review'}
                    </button>
                  </form>
                )}
              </section>
            )}
          </div>
        )}

        {customOrder && (
          <div className="bg-champagne/60 border border-goldBurnished/40 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-maroonRegal">
                <Scissors className="w-5 h-5" />
                <h2 className="font-serif text-xl font-bold">{customOrder.ticketNumber}</h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-maroonRegal text-ivory text-xs font-semibold">
                {customOrder.stitchingStatus}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {BESPOKE_STEPS.map((step, idx) => {
                const activeIdx = BESPOKE_STEPS.indexOf(customOrder.stitchingStatus);
                const done = activeIdx >= idx;
                return (
                  <div
                    key={step}
                    className={`p-2 rounded-xl text-center text-[10px] font-bold ${
                      done ? 'bg-maroonRegal text-ivory' : 'bg-ivory text-espresso/40 border border-goldBurnished/20'
                    }`}
                  >
                    {step.replace('_', ' ')}
                  </div>
                );
              })}
            </div>

            <div className="text-sm space-y-1">
              <p><strong>Pet:</strong> {customOrder.petName} ({customOrder.breed})</p>
              <p><strong>Garment:</strong> {customOrder.clothStyleName} · {customOrder.fabricColorPreference}</p>
              {customOrder.tailorNotes && (
                <p><strong>Atelier Tailor Notes:</strong> {customOrder.tailorNotes}</p>
              )}
            </div>

            {cancelError && (
              <div className="p-3 rounded-xl bg-maroonRegal/10 border border-maroonRegal/30 text-maroonRegal text-xs">
                {cancelError}
              </div>
            )}

            {customOrder.stitchingStatus === 'CANCELLED' ? (
              <div className="p-4 rounded-2xl bg-maroonRegal/10 border border-maroonRegal/30 text-xs text-maroonRegal">
                <strong>Bespoke Ticket Cancelled</strong>
                {customOrder.cancellationReason && <p className="mt-1">Reason: {customOrder.cancellationReason}</p>}
              </div>
            ) : customOrder.cancellable ? (
              <div className="p-4 rounded-2xl bg-ivory border border-goldBurnished/40 space-y-3">
                <p className="text-xs text-espresso/80">
                  You can cancel this bespoke request while it is in <strong>PENDING_REVIEW</strong> (before fabric cutting begins).
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Optional cancellation reason"
                    className="flex-1 px-3 py-2 rounded-xl bg-champagne/40 border border-goldBurnished/30 text-xs"
                  />
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={handleCancelCustomOrder}
                    className="px-4 py-2 rounded-xl bg-maroonRegal text-ivory text-xs font-semibold hover:bg-maroonRegal/90 disabled:opacity-50"
                  >
                    {cancelling ? 'Cancelling...' : 'Cancel Bespoke Request'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-espresso/75">
                Tailoring in progress ({customOrder.stitchingStatus}) — custom-cut garments cannot be cancelled once fabric cutting begins.
              </p>
            )}
          </div>
        )}
      </main>
    </>
  );
}
