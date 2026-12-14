import { Link } from 'react-router-dom';
import { ShieldAlert, Truck, Lock, Scale, Video, Mail, Phone } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export type PolicyKind = 'returns' | 'shipping' | 'privacy' | 'terms';

export function PolicyPage({ kind }: { kind: PolicyKind }) {
  const metaMap: Record<PolicyKind, { title: string; description: string; path: string }> = {
    returns: {
      title: 'No-Return & Hygiene Policy | ZOONIQ — PET FASHION HOUSE',
      description:
        'Strict No-Return Policy for pet hygiene and custom-stitched outfits, with a 48-hour damaged/defective/wrong-item replacement exception with continuous unboxing video.',
      path: '/policies/returns',
    },
    shipping: {
      title: 'Shipping & Tailoring Timelines | ZOONIQ — PET FASHION HOUSE',
      description:
        'Ready-to-wear dispatch and bespoke custom tailoring timelines across India.',
      path: '/policies/shipping',
    },
    privacy: {
      title: 'Privacy Policy & Grievance Officer | ZOONIQ — PET FASHION HOUSE',
      description:
        'How ZOONIQ handles pet measurements, order details, and Grievance Officer contact details.',
      path: '/policies/privacy',
    },
    terms: {
      title: 'Terms of Service | ZOONIQ — PET FASHION HOUSE',
      description:
        'Terms of use, ₹0-fee UPI + WhatsApp checkout terms, and India E-Commerce Rules compliance.',
      path: '/policies/terms',
    },
  };

  const meta = metaMap[kind];

  return (
    <>
      <SeoHead title={meta.title} description={meta.description} canonicalPath={meta.path} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          {(
            [
              ['returns', 'No-Return Policy'],
              ['shipping', 'Shipping & Tailoring'],
              ['privacy', 'Privacy Policy'],
              ['terms', 'Terms & Grievance'],
            ] as const
          ).map(([id, label]) => (
            <Link
              key={id}
              to={`/policies/${id}`}
              className={`px-3.5 py-1.5 rounded-full border transition-colors ${
                kind === id
                  ? 'bg-emeraldRoyal text-ivory border-emeraldRoyal'
                  : 'bg-champagne/70 border-goldBurnished/30 text-espresso hover:border-emeraldRoyal'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        {kind === 'returns' && (
          <article className="bg-champagne/60 border border-goldBurnished/40 rounded-3xl p-6 md:p-10 space-y-6">
            <div className="flex items-center gap-2 text-maroonRegal">
              <ShieldAlert className="w-6 h-6" />
              <h1 className="font-serif text-3xl font-bold">Return, Refund &amp; Cancellation Policy</h1>
            </div>
            <p className="text-xs text-espresso/70">
              Drafted in compliance with the <strong>Consumer Protection Act, 2019</strong> and the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong> (India).
            </p>

            {/* 1. Cancellation Windows */}
            <div className="bg-ivory rounded-2xl p-5 border border-goldBurnished/40 space-y-3">
              <h2 className="font-serif text-xl font-bold text-emeraldRoyal">
                1. Order Cancellation Policy (Zero Cancellation Fee)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-champagne/50 border border-goldBurnished/30 space-y-1">
                  <p className="font-bold text-emeraldRoyal">Ready-to-Wear Garments</p>
                  <p className="text-xs text-espresso/85 leading-relaxed">
                    Free self-service cancellation on <Link to="/track-order" className="underline font-semibold">Track Order</Link> within <strong>2 hours</strong> of placing the order, provided it has not been <strong>PACKED</strong> or <strong>SHIPPED</strong>.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-champagne/50 border border-goldBurnished/30 space-y-1">
                  <p className="font-bold text-maroonRegal">Bespoke / Custom-Stitched Orders</p>
                  <p className="text-xs text-espresso/85 leading-relaxed">
                    Free cancellation <strong>only while status is PENDING_REVIEW</strong>. Once our master tailor begins <strong>FABRIC_CUTTING</strong> or <strong>STITCHING</strong>, custom-cut outfits cannot be cancelled.
                  </p>
                </div>
              </div>
              <p className="text-xs text-espresso/80">
                <strong>Refund Timeline:</strong> For pre-paid UPI orders cancelled within the eligible window, 100% of the order amount is refunded to your original UPI ID within <strong>5–7 business days</strong>.
              </p>
            </div>

            {/* 2. No-Return Policy */}
            <div className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-emeraldRoyal">
                2. Strict No-Return &amp; Pet Hygiene Policy
              </h2>
              <p className="text-sm leading-relaxed text-espresso/85">
                Every ZOONIQ garment is crafted with skin-safe mulmul, Banarasi silk, or silent-snap closures. To guarantee <strong>100% pet hygiene</strong> (preventing cross-pet transfer of fur, dander, ticks, or skin allergens) and because bespoke pieces are <strong>custom-tailored to your pet&apos;s exact measurements</strong>, we follow a <strong>No-Return and No-Exchange policy</strong> after dispatch — clearly disclosed prior to checkout in accordance with Indian E-Commerce Rules.
              </p>
            </div>

            {/* 3. Mandatory Defect / Damage Remedy */}
            <div className="bg-ivory rounded-2xl p-5 border border-goldBurnished/40 space-y-3">
              <h2 className="font-serif text-xl font-bold text-emeraldRoyal flex items-center gap-2">
                <Video className="w-5 h-5 text-maroonRegal" />
                3. 48-Hour Damaged / Defective / Wrong Item Remedy
              </h2>
              <p className="text-sm text-espresso/85">
                In line with the Consumer Protection Act, 2019, you are entitled to a <strong>free replacement or full UPI refund</strong> (within 5–7 business days) if you receive a physically damaged, manufacturing-defective, or wrong item/size compared to your invoice.
              </p>
              <ul className="list-disc pl-5 text-sm space-y-1.5 text-espresso/80">
                <li>Report the issue within <strong>48 hours of delivery</strong> via WhatsApp (`+91 82170 52697`) or email (`support@zooniq.store`) with your Order Number (`ZNQ-YYYY-XXXX`).</li>
                <li>A <strong>continuous, unedited 360° unboxing video</strong> (starting from the sealed shipping label before opening) is mandatory to verify transit damage or wrong-item claims.</li>
                <li>Garments must remain unworn, unwashed, and free of pet hair, with original ZOONIQ tags intact.</li>
              </ul>
            </div>

            <GrievanceBlock />
          </article>
        )}

        {kind === 'shipping' && (
          <article className="bg-champagne/60 border border-goldBurnished/40 rounded-3xl p-6 md:p-10 space-y-5">
            <div className="flex items-center gap-2 text-emeraldRoyal">
              <Truck className="w-6 h-6" />
              <h1 className="font-serif text-3xl font-bold">Shipping &amp; Tailoring Timelines</h1>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-ivory p-5 rounded-2xl border border-goldBurnished/30 space-y-2">
                <h2 className="font-serif text-lg font-bold text-emeraldRoyal">Ready-to-Wear Couture</h2>
                <p className="text-sm text-espresso/80">
                  Dispatched within <strong>1–2 business days</strong> after UPI confirmation. Pan-India delivery takes <strong>3–5 business days</strong>.
                </p>
              </div>
              <div className="bg-ivory p-5 rounded-2xl border border-goldBurnished/30 space-y-2">
                <h2 className="font-serif text-lg font-bold text-maroonRegal">Bespoke Custom Stitching</h2>
                <p className="text-sm text-espresso/80">
                  Pattern drafting, hand-embroidery, and tailoring take <strong>5–8 business days</strong> before dispatch. Track live stages on{' '}
                  <Link to="/track-order" className="underline font-semibold">Track Order</Link>.
                </p>
              </div>
            </div>
          </article>
        )}

        {kind === 'privacy' && (
          <article className="bg-champagne/60 border border-goldBurnished/40 rounded-3xl p-6 md:p-10 space-y-5">
            <div className="flex items-center gap-2 text-emeraldRoyal">
              <Lock className="w-6 h-6" />
              <h1 className="font-serif text-3xl font-bold">Privacy Policy</h1>
            </div>
            <p className="text-sm text-espresso/85 leading-relaxed">
              ZOONIQ collects only the information required to fulfill your order, tailor your pet&apos;s outfit, and send order updates via WhatsApp/email (name, phone number, shipping address, pet measurements, and optional reference/testimonial photos). We never sell customer data to third parties.
            </p>
            <GrievanceBlock />
          </article>
        )}

        {kind === 'terms' && (
          <article className="bg-champagne/60 border border-goldBurnished/40 rounded-3xl p-6 md:p-10 space-y-5">
            <div className="flex items-center gap-2 text-emeraldRoyal">
              <Scale className="w-6 h-6" />
              <h1 className="font-serif text-3xl font-bold">Terms of Service</h1>
            </div>
            <p className="text-sm text-espresso/85 leading-relaxed">
              All prices are listed in Indian Rupees (INR). Orders placed via our ₹0-fee WhatsApp + UPI checkout are reserved in our inventory system upon submission and confirmed once UPI payment is verified. By placing an order, you confirm that you have verified your pet&apos;s measurements and accepted our{' '}
              <Link to="/policies/returns" className="text-maroonRegal font-semibold underline">
                No-Return &amp; Hygiene Policy
              </Link>.
            </p>
            <GrievanceBlock />
          </article>
        )}
      </main>
    </>
  );
}

function GrievanceBlock() {
  return (
    <section className="bg-ivory rounded-2xl p-5 border border-goldBurnished/40 space-y-2">
      <h2 className="font-serif text-lg font-bold text-emeraldRoyal">
        Grievance Officer &amp; Customer Support (Consumer Protection E-Commerce Rules, 2020)
      </h2>
      <p className="text-xs text-espresso/80">
        In accordance with the Consumer Protection (E-Commerce) Rules, 2020, our designated Grievance Officer &amp; Support Desk responds within 48 hours:
      </p>
      <div className="text-sm space-y-1 pt-1">
        <p><strong>Grievance Officer:</strong> Atelier Compliance Desk — ZOONIQ Pet Fashion House</p>
        <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-emeraldRoyal" /> support@zooniq.store</p>
        <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-emeraldRoyal" /> +91 82170 52697 (Mon–Sat, 10:00 AM – 6:30 PM IST)</p>
      </div>
    </section>
  );
}
