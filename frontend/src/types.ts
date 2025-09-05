export interface Shipment {
  id: string;
  tracking_number: string;
  origin: string;
  destination: string;
  shipped_date: string;
  estimated_delivery: string;
  actual_delivery?: string;
  carrier: string;
  created_at: string;
  status: 'Delayed' | 'On Time' | 'In Transit';
  days_until_delivery: number;
}
