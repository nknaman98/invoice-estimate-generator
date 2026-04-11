export interface Item {
  item_code: number;
  item_description: string;
  rate: number;
}

export interface ItemPayload {
  item_description: string;
  rate: number;
}

export interface BulkUpsertResult {
  created: number;
  updated: number;
  errors: string[];
}

const BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:8000') + '/api';

export const itemApi = {
  getAll: async (): Promise<Item[]> => {
    const res = await fetch(`${BASE_URL}/items`);
    if (!res.ok) throw new Error('Failed to fetch items');
    return res.json();
  },

  create: async (payload: ItemPayload): Promise<Item> => {
    const res = await fetch(`${BASE_URL}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail?.[0]?.msg ?? err.detail ?? 'Failed to create item');
    }
    return res.json();
  },

  update: async (itemCode: number, payload: ItemPayload): Promise<Item> => {
    const res = await fetch(`${BASE_URL}/items/${itemCode}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail?.[0]?.msg ?? err.detail ?? 'Failed to update item');
    }
    return res.json();
  },

  delete: async (itemCode: number): Promise<void> => {
    const res = await fetch(`${BASE_URL}/items/${itemCode}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete item');
  },

  bulkUpsert: async (items: ItemPayload[]): Promise<BulkUpsertResult> => {
    const res = await fetch(`${BASE_URL}/items/bulk-upsert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(items),
    });
    if (!res.ok) throw new Error('Bulk upsert failed');
    return res.json();
  },
};
