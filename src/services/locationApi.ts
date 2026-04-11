export interface Location {
  location_id: number;
  location_name: string;
}

export interface LocationPayload {
  location_name: string;
}

const BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:8000') + '/api';

export const locationApi = {
  getAll: async (): Promise<Location[]> => {
    const res = await fetch(`${BASE_URL}/locations`);
    if (!res.ok) throw new Error('Failed to fetch locations');
    return res.json();
  },

  create: async (payload: LocationPayload): Promise<Location> => {
    const res = await fetch(`${BASE_URL}/locations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail ?? 'Failed to create location');
    }
    return res.json();
  },

  update: async (locationId: number, payload: LocationPayload): Promise<Location> => {
    const res = await fetch(`${BASE_URL}/locations/${locationId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail ?? 'Failed to update location');
    }
    return res.json();
  },

  delete: async (locationId: number): Promise<void> => {
    const res = await fetch(`${BASE_URL}/locations/${locationId}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete location');
  },
};
