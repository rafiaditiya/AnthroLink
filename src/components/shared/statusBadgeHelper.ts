import type { DemoMatchStatus } from '../../data/staticDemoData';

type BadgeVariant = 'default' | 'success' | 'warning' | 'info' | 'danger';

export function getMatchStatusVariant(status: DemoMatchStatus): BadgeVariant {
  switch (status) {
    case 'Completed':
    case 'Confirmed':
      return 'success';
    case 'Awaiting Confirmation':
    case 'Handover':
      return 'warning';
    case 'Rejected':
    case 'Cancelled':
      return 'danger';
  }
}
