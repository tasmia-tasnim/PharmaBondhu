import React from 'react';

export type DummyPrescriptionVariant = 'shuchona' | 'diabetes';

interface DummyPrescriptionPadProps {
  variant: DummyPrescriptionVariant;
  scanning?: boolean;
  compact?: boolean;
}

export const DummyPrescriptionPad: React.FC<DummyPrescriptionPadProps> = ({
  variant,
  scanning = false,
  compact = false,
}) => {
  const isShuchona = variant === 'shuchona';

  return (
    <div
      className={`relative rounded-2xl bg-[#FFFDF7] border-2 border-slate-300 shadow-md overflow-hidden text-left select-none ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      {/* Subtle paper lines background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: 'repeating-linear-gradient(to bottom, #1e3a8a 0px, #1e3a8a 1px, transparent 1px, transparent 22px)',
        }}
      />

      {/* Animated Scanner Laser Sweep during OCR reading */}
      {scanning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-teal-500 to-transparent shadow-[0_0_16px_4px_rgba(20,184,166,0.65)] z-20 animate-scan-sweep"
        />
      )}

      {/* Chamber / Doctor Header */}
      <div className="relative z-10 border-b-2 border-teal-800/30 pb-2 flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-teal-900 tracking-tight">
            {isShuchona ? 'Dr. Farhana Rahman' : 'Prof. Dr. Mahbub Alam'}
          </p>
          <p className="text-[10px] font-semibold text-slate-600">
            {isShuchona
              ? 'MBBS, FCPS (Medicine) • Dhanmondi Clinic, Dhaka'
              : 'MBBS, MD (Endocrinology) • Green Road Hospital'}
          </p>
        </div>
        <span className="text-[10px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md shrink-0">
          BMDC #A-49210
        </span>
      </div>

      {/* Patient Meta Row */}
      <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-700 py-1.5 border-b border-dashed border-slate-300">
        <span>
          <strong>Patient:</strong>{' '}
          <span className="font-serif italic text-[#1E3A8A] font-bold">
            {isShuchona ? 'Shuchona Akter' : 'Abdul Malek'}
          </span>
        </span>
        <span>
          <strong>Age:</strong>{' '}
          <span className="font-serif italic text-[#1E3A8A] font-semibold">
            {isShuchona ? '24Y' : '62Y'}
          </span>{' '}
          • 06/12/26
        </span>
      </div>

      {/* Handwritten Rx Body */}
      <div className="relative z-10 pt-2.5 pb-2 flex gap-2.5">
        <div className="text-xl font-serif font-black italic text-teal-900 leading-none pt-0.5 shrink-0">
          ℞
        </div>

        <div className="flex-1 space-y-2 font-serif italic text-[#1E3A8A]">
          {isShuchona ? (
            <>
              <div className="leading-tight -rotate-[0.6deg]">
                <p className="text-[13px] font-bold">1. Tab. Napa Extra 500mg</p>
                <p className="text-[11px] pl-3 text-blue-900/90">
                  1 + 1 + 1 — (খাবারের পর) — 5 days
                </p>
              </div>
              <div className="leading-tight rotate-[0.5deg] bg-amber-100/60 rounded px-1 -mx-1">
                <p className="text-[13px] font-bold tracking-wide">
                  2. Cap. Sergel 20mg
                </p>
                <p className="text-[11px] pl-3 text-blue-900/90">
                  1 + 0 + 1 — (30 min before meal) — 14 days
                </p>
              </div>
              <div className="leading-tight -rotate-[0.4deg]">
                <p className="text-[13px] font-bold">3. Tab. Monas 10mg</p>
                <p className="text-[11px] pl-3 text-blue-900/90">
                  0 + 0 + 1 — (রাতে ঘুমানোর আগে) — 15 days
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="leading-tight -rotate-[0.5deg]">
                <p className="text-[13px] font-bold">1. Inj. Mixtard 30 HM</p>
                <p className="text-[11px] pl-3 text-blue-900/90">
                  12 IU + 0 + 8 IU — (before meal) — 30 days
                </p>
              </div>
              <div className="leading-tight rotate-[0.6deg] bg-amber-100/60 rounded px-1 -mx-1">
                <p className="text-[13px] font-bold">2. Tab. Zimax 500mg</p>
                <p className="text-[11px] pl-3 text-blue-900/90">
                  1 + 0 + 0 — (after breakfast) — 5 days
                </p>
              </div>
              <div className="leading-tight -rotate-[0.3deg]">
                <p className="text-[13px] font-bold">3. Cap. Sergel 20mg</p>
                <p className="text-[11px] pl-3 text-blue-900/90">
                  1 + 0 + 1 — (before meal) — 14 days
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Doctor Signature Footer */}
      <div className="relative z-10 flex items-end justify-between pt-1.5 border-t border-slate-200/80">
        <span className="text-[10px] font-semibold text-slate-500">
          {isShuchona
            ? 'Follow-up after 14 days'
            : 'Check fasting sugar weekly'}
        </span>
        <div className="text-right">
          <svg
            width="68"
            height="18"
            viewBox="0 0 80 22"
            fill="none"
            className="ml-auto text-[#1E3A8A]"
            aria-hidden="true"
          >
            <path
              d="M3 16 C 14 2, 18 20, 29 11 C 37 5, 42 18, 53 10 C 61 4, 67 16, 77 8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <p className="text-[9px] font-bold text-slate-500 leading-none">Doctor Signature</p>
        </div>
      </div>
    </div>
  );
};
