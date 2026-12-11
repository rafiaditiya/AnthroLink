import { Check } from 'lucide-react';
import type { DemoMatchStatus } from '../../data/staticDemoData';

const LIFECYCLE_STEPS: DemoMatchStatus[] = [
  'Awaiting Confirmation',
  'Confirmed',
  'Handover',
  'Completed',
];

interface MatchProgressProps {
  status: DemoMatchStatus;
}

export function MatchProgress({ status }: MatchProgressProps) {
  if (status === 'Rejected' || status === 'Cancelled') {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        Match ini berstatus <strong>{status}</strong>. Kuantitas yang sempat ditahan telah
        dilepaskan kembali.
      </div>
    );
  }

  const currentIndex = LIFECYCLE_STEPS.indexOf(status);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {LIFECYCLE_STEPS.map((step, index) => {
        const isDone = index <= currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <div
            key={step}
            className={`flex items-center gap-2.5 rounded-lg border p-3 ${
              isCurrent
                ? 'border-forest bg-sage/60'
                : isDone
                  ? 'border-border bg-surface'
                  : 'border-border/60 bg-cream/50 opacity-70'
            }`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                isDone ? 'bg-forest text-white' : 'bg-border text-muted'
              }`}
            >
              {isDone ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </span>
            <span className="text-xs font-medium text-ink">{step}</span>
          </div>
        );
      })}
    </div>
  );
}
