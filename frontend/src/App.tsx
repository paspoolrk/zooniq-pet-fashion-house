import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { SplashOverlay } from './components/SplashOverlay';
import { StorefrontPage } from './pages/StorefrontPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { BespokePage } from './pages/BespokePage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { PolicyPage } from './pages/PolicyPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export function App() {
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
            <footer className="border-t border-goldBurnished/25 bg-champagne/60 py-8 px-4 text-center text-xs text-espresso/75 space-y-3 no-print">
              <div className="flex flex-wrap items-center justify-center gap-4 font-semibold text-emeraldRoyal">
                <Link to="/policies/returns" className="hover:underline">No-Return &amp; Hygiene Policy</Link>
                <Link to="/policies/shipping" className="hover:underline">Shipping &amp; Tailoring</Link>
                <Link to="/policies/privacy" className="hover:underline">Privacy Policy</Link>
                <Link to="/policies/terms" className="hover:underline">Terms &amp; Grievance Officer</Link>
              </div>
              <p>© {new Date().getFullYear()} ZOONIQ — PET FASHION HOUSE · Paws. Pose. Slay.</p>
            </footer>
          </div>
        </BrowserRouter>
      </CartProvider>
    </HelmetProvider>
  );
}

export default App;
