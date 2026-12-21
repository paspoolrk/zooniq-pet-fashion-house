import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  Sparkles,
  ShieldCheck,
  Scissors,
  PackageSearch,
  Crown,
  PawPrint,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useState } from 'react';

export function Navbar() {
  const { itemCount, setDrawerOpen } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');

  const species = searchParams.get('species');
  const ethnicOnly = searchParams.get('ethnicOnly') === 'true';
  const isHome = location.pathname === '/';

  const activeTab = (() => {
    if (location.pathname === '/bespoke') return 'BESPOKE';
    if (location.pathname === '/track-order') return 'TRACK';
    if (isHome && ethnicOnly) return 'UTSAV';
    if (isHome && species === 'DOG') return 'DOG';
    if (isHome && species === 'CAT') return 'CAT';
    if (isHome) return 'ALL';
    return '';
  })();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (searchTerm.trim()) {
      params.set('q', searchTerm.trim());
    } else {
      params.delete('q');
    }
    navigate(`/?${params.toString()}`);
  };

  const navItems = [
    { id: 'ALL', label: 'Atelier', to: '/', icon: Crown },
    { id: 'DOG', label: 'Shop Dogs', to: '/?species=DOG', icon: PawPrint },
    { id: 'CAT', label: 'Shop Cats', to: '/?species=CAT', icon: PawPrint },
    { id: 'UTSAV', label: 'Utsav Ethnic', to: '/?ethnicOnly=true', icon: Sparkles, festive: true },
    { id: 'BESPOKE', label: 'Bespoke', to: '/bespoke', icon: Scissors },
    { id: 'TRACK', label: 'Track Order', to: '/track-order', icon: PackageSearch },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-goldBurnished/35 bg-ivory/90 backdrop-blur-lg no-print shadow-sm">
      {import.meta.env.VITE_APP_ENV === 'staging' && (
        <div className="bg-maroonRegal text-ivory text-[11px] font-bold tracking-widest uppercase py-1 px-4 text-center">
          STAGING ENVIRONMENT — TEST MODE (NOT LIVE PRODUCTION)
        </div>
      )}
      <div className="bg-gradient-to-r from-emeraldRoyal via-[#12493A] to-maroonRegal text-ivory text-[11px] tracking-[0.2em] uppercase py-1.5 px-4 text-center font-medium">
        ✦ ZOONIQ — PET FASHION HOUSE · Every Paw Deserves Glam ♡ · ₹0-Fee WhatsApp &amp; UPI Checkout ✦
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center shrink-0 group">
          <img
            src="/zooniq-logo-crest.png"
            alt="ZOONIQ — Pet Fashion House"
            className="h-12 sm:h-14 w-auto object-contain group-hover:scale-105 transition-transform drop-shadow-sm"
          />
        </Link>

        {/* Trendy Segmented Pill Navigation */}
        <nav
          aria-label="Main Navigation"
          className="hidden xl:flex items-center gap-1 p-1.5 rounded-full bg-champagne/80 border border-goldBurnished/35 shadow-inner"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <Link
                key={item.id}
                to={item.to}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? item.festive
                      ? 'bg-gradient-to-r from-maroonRegal to-[#8A243B] text-ivory shadow-md ring-1 ring-goldBurnished/50'
                      : 'bg-gradient-to-r from-emeraldRoyal to-[#145240] text-ivory shadow-md ring-1 ring-goldBurnished/50'
                    : item.festive
                      ? 'text-maroonRegal hover:bg-maroonRegal/10'
                      : 'text-espresso/80 hover:text-emeraldRoyal hover:bg-ivory/80'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-goldBurnished' : ''}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
            <Search className="w-4 h-4 text-espresso/50 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search sherwani, tuxedo..."
              className="pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-full bg-champagne/75 border border-goldBurnished/40 focus:outline-none focus:border-emeraldRoyal w-40 lg:w-48 transition-colors"
            />
          </form>

          <Link
            to="/admin"
            title="Admin Atelier"
            className={`p-2 rounded-full border transition-all ${
              location.pathname.startsWith('/admin')
                ? 'bg-emeraldRoyal text-goldBurnished border-goldBurnished shadow-sm'
                : 'border-transparent hover:bg-champagne text-espresso/75 hover:text-emeraldRoyal'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
          </Link>

          <button
            type="button"
            aria-label="Open Atelier Bag"
            onClick={() => setDrawerOpen(true)}
            className="relative inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-emeraldRoyal to-[#145240] text-ivory text-xs sm:text-sm font-semibold hover:shadow-md transition-all border border-goldBurnished/40"
          >
            <ShoppingBag className="w-4 h-4 text-goldBurnished" />
            <span className="hidden sm:inline">Bag</span>
            {itemCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-goldBurnished text-espresso">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Pill Nav Strip */}
      <div className="xl:hidden flex items-center gap-2 px-4 py-2 overflow-x-auto border-t border-goldBurnished/20 bg-champagne/40 text-xs font-semibold whitespace-nowrap">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <Link
              key={item.id}
              to={item.to}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-all ${
                isActive
                  ? item.festive
                    ? 'bg-maroonRegal text-ivory shadow-sm'
                    : 'bg-emeraldRoyal text-ivory shadow-sm'
                  : item.festive
                    ? 'text-maroonRegal bg-maroonRegal/10'
                    : 'text-espresso/80 bg-ivory/80 border border-goldBurnished/25'
              }`}
            >
              <Icon className={`w-3 h-3 ${isActive ? 'text-goldBurnished' : ''}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
