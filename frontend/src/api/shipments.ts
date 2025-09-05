import { Shipment } from '../types';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export const shipmentsApi = {
  async getAll(jwt?: string): Promise<Shipment[]> {
    const headers: Record<string, string> = {};
    if (jwt) {
      headers['Authorization'] = `Bearer ${jwt}`;
    }

    const response = await fetch(`${API_BASE_URL}/shipments`, {
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to fetch shipments');
    }
    return response.json();
  },

  async markDelivered(
    id: string,
    actualDelivery?: string,
    jwt?: string
  ): Promise<Shipment> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (jwt) {
      headers['Authorization'] = `Bearer ${jwt}`;
    }

    const response = await fetch(
      `${API_BASE_URL}/shipments/${id}/mark-delivered`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          actual_delivery: actualDelivery,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to mark shipment as delivered');
    }

    return response.json();
  },
};
