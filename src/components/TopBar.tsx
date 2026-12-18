import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface TopBarProps {
  onOpenCommission: () => void;
}

const NAV_LINKS = [
  { href: '#practice', label: 'Practice' },
  { href: '#works', label: 'Works' },
  { href: '#materials', label: 'Materials' },
  { href: '#atelier', label: 'Atelier' },
];

export default function TopBar({ onOpenCommission }: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F7F6F2] border-b border-[#0B0B0C]/15">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          data-magnetic
          data-magnetic-scale="1.6"
          className="text-lg font-bold tracking-tight text-[#0B0B0C] whitespace-nowrap shrink-0"
        >
          Kronvall
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#52525B]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              data-magnetic
              data-magnetic-scale="1.5"
              className="py-2 hover:text-[#0B0B0C] underline-offset-4 hover:underline decoration-[#E63B1F] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA (+ accessible mobile nav toggle on <md) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 border border-[#0B0B0C]/20 text-[#0B0B0C] hover:border-[#0B0B0C] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenCommission}
            data-magnetic
            data-magnetic-scale="1.8"
            data-magnetic-label="Brief"
            className="min-h-[40px] px-5 py-2 bg-[#0B0B0C] text-[#F7F6F2] text-sm font-semibold hover:bg-[#E63B1F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Commission
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile Primary"
          className="md:hidden border-t border-[#0B0B0C]/15 bg-[#F7F6F2] px-4 py-3 flex flex-col divide-y divide-[#0B0B0C]/10"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] flex items-center justify-between text-base font-medium text-[#0B0B0C] hover:text-[#E63B1F] transition-colors"
            >
              <span>{link.label}</span>
              <span className="font-mono text-xs text-[#52525B]">Jump</span>
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
