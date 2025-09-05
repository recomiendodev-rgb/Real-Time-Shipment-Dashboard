import { useState } from 'react';
import {
  MapPin,
  Calendar,
  Package,
  Clock,
  CheckCircle,
  AlertTriangle,
  Truck,
} from 'lucide-react';
import { clsx } from 'clsx';

import { Shipment } from '../types';

interface ShipmentCardProps {
  shipment: Shipment;
  onMarkDelivered?: (id: string) => Promise<void>;
}

export function ShipmentCard({ shipment, onMarkDelivered }: ShipmentCardProps) {
  const [isMarkingDelivered, setIsMarkingDelivered] = useState(false);
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'On Time':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Delayed':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'In Transit':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'On Time':
        return <CheckCircle className="w-4 h-4" />;
      case 'Delayed':
        return <AlertTriangle className="w-4 h-4" />;
      case 'In Transit':
        return <Truck className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getDaysText = (days: number) => {
    if (days < 0) {
      return `${Math.abs(days)} days overdue`;
    } else if (days === 0) {
      return 'Due today';
    } else if (days === 1) {
      return 'Due tomorrow';
    } else {
      return `${days} days remaining`;
    }
  };

  const handleMarkDelivered = async () => {
    if (!onMarkDelivered) return;

    setIsMarkingDelivered(true);
    try {
      await onMarkDelivered(shipment.id);
    } catch (error) {
      // Error handling is done in parent component
    } finally {
      setIsMarkingDelivered(false);
    }
  };

  const canMarkDelivered =
    !shipment.actual_delivery && shipment.status === 'In Transit';
  const isDelivered = !!shipment.actual_delivery;

  return (
    <div
      className={clsx(
        'rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow',
        isDelivered
          ? 'bg-green-50 border-green-200' // Subtle green tint for delivered
          : 'bg-white border-gray-200' // Normal white for active shipments
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Package className="w-6 h-6 text-gray-600" />
          <div>
            <h3 className="font-semibold text-gray-900">
              {shipment.tracking_number}
            </h3>
            <p className="text-sm text-gray-500">{shipment.carrier}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isDelivered ? (
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-300">
              <CheckCircle className="w-3 h-3" />
              DELIVERED
            </div>
          ) : (
            <div
              className={clsx(
                'inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border',
                getStatusColor(shipment.status)
              )}
            >
              {getStatusIcon(shipment.status)}
              {shipment.status}
            </div>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-gray-900">From</p>
            <p className="text-sm text-gray-600">{shipment.origin}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-gray-900">To</p>
            <p className="text-sm text-gray-600">{shipment.destination}</p>
          </div>
        </div>
      </div>

      <div
        className={clsx(
          'grid gap-4 text-sm',
          isDelivered ? 'md:grid-cols-2' : 'md:grid-cols-3'
        )}
      >
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <div>
            <p className="text-gray-500">Shipped</p>
            <p className="font-medium">{formatDate(shipment.shipped_date)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <div>
            <p className="text-gray-500">Est. Delivery</p>
            <p className="font-medium">
              {formatDate(shipment.estimated_delivery)}
            </p>
          </div>
        </div>
        {!isDelivered && (
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <div>
              <p className="text-gray-500">Timeline</p>
              <p
                className={clsx(
                  'font-medium',
                  shipment.days_until_delivery < 0
                    ? 'text-red-600'
                    : shipment.days_until_delivery <= 1
                      ? 'text-green-600'
                      : 'text-blue-600'
                )}
              >
                {getDaysText(shipment.days_until_delivery)}
              </p>
            </div>
          </div>
        )}
      </div>

      {canMarkDelivered && onMarkDelivered && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <button
            onClick={handleMarkDelivered}
            disabled={isMarkingDelivered}
            className={clsx(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              isMarkingDelivered
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2'
            )}
          >
            {isMarkingDelivered ? (
              <>
                <div className="w-4 h-4 border-2 border-gray-300 border-t-transparent rounded-full animate-spin" />
                Marking Delivered...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Mark as Delivered
              </>
            )}
          </button>
        </div>
      )}

      {shipment.actual_delivery && (
        <div className="mt-4 pt-4 border-t border-green-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-gray-600">Delivered on</span>
              <span className="font-semibold text-green-700">
                {formatDate(shipment.actual_delivery)}
              </span>
            </div>
            <div className="text-xs text-green-600 font-medium">
              {shipment.status === 'On Time'
                ? '✅ On Time'
                : '⚠️ Late Delivery'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
