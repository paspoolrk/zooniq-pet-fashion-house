import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Instagram, Facebook, MessageCircle } from 'lucide-react';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { SplashOverlay } from './components/SplashOverlay';
import { StorefrontPage } from './pages/StorefrontPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { BreedLandingPage } from './pages/BreedLandingPage';
import { BespokePage } from './pages/BespokePage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { PolicyPage } from './pages/PolicyPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export function App() {
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_BUSINESS_NUMBER || '918217052697';
  const instagramUrl = import.meta.env.VITE_INSTAGRAM_URL || 'https://www.instagram.com/zooniq_pet_fashion_house/';
  const facebookUrl = import.meta.env.VITE_FACEBOOK_URL || 'https://www.facebook.com/profile.php?id=61597221131200';
  const customWaUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Namaste ZOONIQ Atelier! 🐾✨ I would like to request a custom-stitched outfit for my pet.'
  )}`;

  return (
    <HelmetProvider>
      <CartProvider>
        <BrowserRouter>
          <SplashOverlay />
          <div className="min-h-screen flex flex-col text-espresso">
            <Navbar />
            <CartDrawer />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<StorefrontPage />} />
                <Route path="/dogs" element={<StorefrontPage presetSpecies="DOG" />} />
                <Route path="/cats" element={<StorefrontPage presetSpecies="CAT" />} />
                <Route path="/utsav" element={<StorefrontPage presetEthnicOnly />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/breed/:slug" element={<BreedLandingPage />} />
                <Route path="/bespoke" element={<BespokePage />} />
                <Route path="/track-order" element={<TrackOrderPage />} />
                <Route path="/policies/returns" element={<PolicyPage kind="returns" />} />
                <Route path="/policies/shipping" element={<PolicyPage kind="shipping" />} />
                <Route path="/policies/privacy" element={<PolicyPage kind="privacy" />} />
                <Route path="/policies/terms" element={<PolicyPage kind="terms" />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
              </Routes>
            </div>
            <footer className="border-t border-goldBurnished/25 bg-champagne/60 py-8 px-4 text-center text-xs text-espresso/75 space-y-4 no-print">
              <div className="flex flex-wrap items-center justify-center gap-4 font-semibold text-emeraldRoyal">
                <Link to="/policies/returns" className="hover:underline">No-Return &amp; Hygiene Policy</Link>
                <Link to="/policies/shipping" className="hover:underline">Shipping &amp; Tailoring</Link>
                <Link to="/policies/privacy" className="hover:underline">Privacy Policy</Link>
                <Link to="/policies/terms" className="hover:underline">Terms &amp; Grievance Officer</Link>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-ivory border border-goldBurnished/40 text-espresso hover:border-maroonRegal hover:text-maroonRegal font-semibold transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" /> Instagram
                </a>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-ivory border border-goldBurnished/40 text-espresso hover:border-emeraldRoyal hover:text-emeraldRoyal font-semibold transition-colors"
                >
                  <Facebook className="w-3.5 h-3.5" /> Facebook
                </a>
                <a
                  href="mailto:support@zooniq.store"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-ivory border border-goldBurnished/40 hover:border-emeraldRoyal text-espresso font-medium transition-colors"
                >
                  support@zooniq.store
                </a>
                <a
                  href={customWaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emeraldRoyal text-ivory hover:bg-emeraldRoyal/90 font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-goldBurnished" /> WhatsApp Custom Order
                </a>
              </div>
              <p>© {new Date().getFullYear()} ZOONIQ — PET FASHION HOUSE · Paws. Pose. Slay.</p>
            </footer>

            {/* Floating WhatsApp Custom Order Concierge */}
            <a
              href={customWaUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp Custom Order Concierge"
              className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emeraldRoyal text-ivory text-xs font-semibold shadow-xl border border-goldBurnished/60 hover:scale-105 transition-transform no-print"
            >
              <MessageCircle className="w-4 h-4 text-goldBurnished" />
              <span className="hidden sm:inline">Custom Order on WhatsApp</span>
            </a>
          </div>
        </BrowserRouter>
      </CartProvider>
    </HelmetProvider>
  );
}

export default App;
