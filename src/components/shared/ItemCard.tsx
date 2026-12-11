import { MapPin, Package, Pencil } from 'lucide-react';
import type { GoodsCategory, ItemCondition, ListingStatus } from '../../types/anthrolink';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export interface PublicExploreItem {
  id: string;
  type: 'request' | 'offer';
  userId: string;
  userName: string;
  itemName: string;
  category: GoodsCategory;
  quantity: number;
  remainingQuantity: number;
  condition: ItemCondition;
  description: string;
  region: string;
  status: ListingStatus;
  createdAtLabel: string;
}

interface ItemCardProps {
  item: PublicExploreItem;
  actionLabel?: string;
  onAction?: () => void;
  onEdit?: () => void;
}

export function ItemCard({ item, actionLabel, onAction, onEdit }: ItemCardProps) {
  const isRequest = item.type === 'request';

  return (
    <Card className="flex h-full flex-col justify-between gap-4 transition-shadow hover:shadow-md">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Badge variant={isRequest ? 'warning' : 'success'}>
              {isRequest ? 'Request' : 'Offer'}
            </Badge>
            <Badge variant="default">{item.status}</Badge>
          </div>
          <span className="text-xs font-medium text-muted">{item.category}</span>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-ink">{item.itemName}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{item.description}</p>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Package className="h-4 w-4 text-forest" strokeWidth={1.75} />
            {isRequest
              ? `Sisa kebutuhan ${item.remainingQuantity} dari ${item.quantity}`
              : `Tersedia ${item.remainingQuantity} dari ${item.quantity}`}{' '}
            • {item.condition}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4 text-forest" strokeWidth={1.75} />
            {item.region}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-muted">
          Oleh <strong className="font-medium text-ink">{item.userName}</strong> •{' '}
          {item.createdAtLabel}
        </span>
        <div className="flex items-center gap-2">
          {onEdit && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
          )}
          {actionLabel && onAction && (
            <Button variant="secondary" size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
