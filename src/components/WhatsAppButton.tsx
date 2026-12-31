import { useEffect, useState } from 'react';
import { Check, Copy, Info, MessageCircle, X } from 'lucide-react';
import {
  buildGeneralEnquiryMessage,
} from '../data/business';
import { useStore } from '../store/StoreContext';
import type { WhatsAppModalState } from '../types';

interface WhatsAppButtonProps {
  onOpenModal: (title: string, message: string) => void;
}

/** Floating WhatsApp button shown on every page. */
export function WhatsAppButton({ onOpenModal }: WhatsAppButtonProps) {
  const { business } = useStore();
  return (
    <button
      type="button"
      onClick={() => onOpenModal('WhatsApp Enquiry', buildGeneralEnquiryMessage())}
      aria-label={`Chat with ${business.name} on WhatsApp`}
      className="hidden lg:inline-flex fixed bottom-5 right-5 z-40 group items-center gap-2.5 rounded-full bg-[#16A34A] px-4 py-3.5 text-white shadow-xl shadow-black/30 hover:bg-[#15803D] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
    >
      <MessageCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline text-sm font-semibold pr-1">
        WhatsApp Us
      </span>
    </button>
  );
}

interface WhatsAppModalProps {
  state: WhatsAppModalState;
  onClose: () => void;
}

/**
 * Shown when no real WhatsApp number is configured yet in `src/data/business.ts`,
 * so we never send customers to a fake phone number while still letting them
 * copy and preview the exact auto-generated enquiry message.
 */
export function WhatsAppModal({ state, onClose }: WhatsAppModalProps) {
  const { business } = useStore();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!state.isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [state.isOpen, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [state.isOpen, state.message]);

  if (!state.isOpen) return null;

  const digits = business.whatsappNumber.replace(/\D/g, '');
  const configured = digits.length >= 10;
  const waUrl = configured
    ? `https://wa.me/${digits}?text=${encodeURIComponent(state.message)}`
    : null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(state.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for restricted clipboard environments
      const textarea = document.createElement('textarea');
      textarea.value = state.message;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#0f1419] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-500/20 text-emerald-400">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 id="wa-modal-title" className="font-display text-xl font-bold uppercase tracking-wide">
                {state.title}
              </h3>
              <p className="text-xs text-slate-300">{business.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {!configured && (
            <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
              <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">WhatsApp number not yet added</p>
                <p className="mt-1 text-xs leading-relaxed text-amber-800">
                  No placeholder or fake number is used on this site. Set your real
                  WhatsApp number inside the{' '}
                  <strong>Owner Dashboard → Business Settings</strong> (or in{' '}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                    src/data/business.ts
                  </code>
                  ), and this button will open WhatsApp directly with the message below.
                </p>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Prepared Enquiry Message
            </p>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
              {state.message}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Open in WhatsApp
              </a>
            ) : null}

            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Message Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy Message
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-md bg-[#0f1419] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e2732] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
