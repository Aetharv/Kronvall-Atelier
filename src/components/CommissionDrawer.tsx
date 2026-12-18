import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import type { ProjectTypology } from '../data/atelierData';

interface CommissionDrawerProps {
  open: boolean;
  initialTypology?: ProjectTypology;
  referenceProjectTitle?: string;
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  scale?: string;
  notes?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CommissionDrawer({
  open,
  initialTypology = 'kinetic',
  referenceProjectTitle,
  onClose,
}: CommissionDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [typology, setTypology] = useState<ProjectTypology>(initialTypology);
  const [scale, setScale] = useState('500–2,000 m²');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedRefCode, setSubmittedRefCode] = useState<string | null>(null);

  const drawerRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setTypology(initialTypology);
  }, [initialTypology]);

  useEffect(() => {
    if (referenceProjectTitle) {
      setNotes(`Reference study: ${referenceProjectTitle}. `);
    }
  }, [referenceProjectTitle]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      const closeBtn = drawerRef.current?.querySelector<HTMLElement>('[data-close-drawer]');
      closeBtn?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!name.trim()) nextErrors.name = 'Enter your full name or studio representative.';
    if (!EMAIL_REGEX.test(email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!scale.trim()) nextErrors.scale = 'Specify an approximate site scale.';
    if (notes.trim().length < 12) {
      nextErrors.notes = 'Provide at least a brief 12-character spatial context.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const code = `KA-${new Date().getFullYear()}-${String(
      Math.floor(1000 + Math.random() * 9000)
    )}`;
    setSubmittedRefCode(code);
  };

  const handleReset = () => {
    setSubmittedRefCode(null);
    setName('');
    setEmail('');
    setOrganization('');
    setNotes('');
    setErrors({});
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0B0C]/65 flex justify-end"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="commission-drawer-title"
        className="w-full max-w-[520px] h-full bg-[#F7F6F2] text-[#0B0B0C] border-l border-[#0B0B0C]/20 flex flex-col overflow-y-auto"
      >
        <div className="px-6 sm:px-8 py-5 border-b border-[#0B0B0C]/15 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-[#52525B]">Zurich · Kyoto</p>
            <h2 id="commission-drawer-title" className="text-xl font-bold tracking-tight">
              Commission Inquiry
            </h2>
          </div>
          <button
            type="button"
            data-close-drawer
            onClick={onClose}
            aria-label="Close commission drawer"
            className="w-11 h-11 inline-flex items-center justify-center border border-[#0B0B0C]/20 hover:bg-[#0B0B0C] hover:text-[#F7F6F2] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 flex-1">
          {submittedRefCode ? (
            <div className="border border-[#0B0B0C]/20 bg-[#EFECE4] p-6 space-y-4">
              <div className="flex items-center gap-3 text-[#0B0B0C]">
                <CheckCircle2 className="w-5 h-5 text-[#E63B1F] shrink-0" aria-hidden="true" />
                <h3 className="text-lg font-bold">Brief Logged Locally</h3>
              </div>
              <p className="text-sm text-[#0B0B0C]/85 leading-relaxed">
                Thank you, {name}. Reference{' '}
                <span className="font-mono font-medium tabular-nums">{submittedRefCode}</span> has
                been prepared for {typology} spatial review.
              </p>
              <p className="text-xs font-mono text-[#52525B] pt-2 border-t border-[#0B0B0C]/10">
                Simulated locally in browser state — no external inquiry was transmitted.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[44px] px-4 py-2 border border-[#0B0B0C] text-sm font-semibold hover:bg-[#0B0B0C] hover:text-[#F7F6F2] transition-colors cursor-pointer"
                >
                  Prepare Another Brief
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 py-2 bg-[#0B0B0C] text-[#F7F6F2] text-sm font-semibold hover:bg-[#E63B1F] transition-colors cursor-pointer"
                >
                  Return to Atelier
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <p className="text-sm text-[#52525B] leading-relaxed">
                Outline your architectural site, structural ambition, and timeline. Validated briefs
                receive a local studio dossier reference immediately.
              </p>

              <div>
                <span className="block text-xs font-mono text-[#52525B] mb-2">
                  Primary Typology
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      ['kinetic', 'Kinetic Pavilion'],
                      ['civic', 'Civic Culture'],
                      ['acoustic', 'Acoustic Interior'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTypology(val)}
                      className={`min-h-[44px] px-3 py-2 text-xs font-semibold border text-left transition-colors cursor-pointer whitespace-nowrap ${
                        typology === val
                          ? 'bg-[#0B0B0C] text-[#F7F6F2] border-[#0B0B0C]'
                          : 'bg-transparent text-[#0B0B0C] border-[#0B0B0C]/20 hover:border-[#0B0B0C]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="brief-name" className="block text-xs font-mono text-[#52525B] mb-1.5">
                  Full Name
                </label>
                <input
                  id="brief-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Lukas Meier"
                  className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#0B0B0C]/25 text-sm text-[#0B0B0C] focus:border-[#E63B1F]"
                />
                {errors.name && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#E63B1F]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="brief-email"
                    className="block text-xs font-mono text-[#52525B] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="brief-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@institution.ch"
                    className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#0B0B0C]/25 text-sm text-[#0B0B0C] focus:border-[#E63B1F]"
                  />
                  {errors.email && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#E63B1F]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="brief-org"
                    className="block text-xs font-mono text-[#52525B] mb-1.5"
                  >
                    Institution / Patron
                  </label>
                  <input
                    id="brief-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Kunsthalle Trust"
                    className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#0B0B0C]/25 text-sm text-[#0B0B0C] focus:border-[#E63B1F]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="brief-scale"
                  className="block text-xs font-mono text-[#52525B] mb-1.5"
                >
                  Estimated Footprint
                </label>
                <select
                  id="brief-scale"
                  value={scale}
                  onChange={(e) => setScale(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#0B0B0C]/25 text-sm text-[#0B0B0C] focus:border-[#E63B1F]"
                >
                  <option value="Under 500 m²">Under 500 m² (Pavilion / Chamber)</option>
                  <option value="500–2,000 m²">500–2,000 m² (Cultural Hall)</option>
                  <option value="2,000+ m²">2,000+ m² (Civic Landmark)</option>
                </select>
                {errors.scale && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#E63B1F]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.scale}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="brief-notes"
                  className="block text-xs font-mono text-[#52525B] mb-1.5"
                >
                  Site & Spatial Brief
                </label>
                <textarea
                  id="brief-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe site topography, target clear spans, acoustic requirements, and target completion year..."
                  className="w-full px-3 py-2.5 bg-white border border-[#0B0B0C]/25 text-sm text-[#0B0B0C] focus:border-[#E63B1F]"
                />
                {errors.notes && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#E63B1F]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.notes}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] px-6 py-3 bg-[#0B0B0C] text-[#F7F6F2] text-sm font-semibold hover:bg-[#E63B1F] transition-colors cursor-pointer"
              >
                Submit Commission Brief
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
