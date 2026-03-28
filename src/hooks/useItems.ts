import { useState, useEffect } from 'react';
import { itemApi, Item } from '@/services/itemApi';

export const useItems = (): { items: Item[]; loading: boolean; refetch: () => Promise<void> } => {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchItems = async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await itemApi.getAll();
      setItems(data);
    } catch {
      // Backend may not be running; dropdown will just be empty
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return { items, loading, refetch: fetchItems };
};
