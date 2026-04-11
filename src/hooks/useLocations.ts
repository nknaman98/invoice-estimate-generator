import { useState, useEffect } from 'react';
import { locationApi, Location } from '@/services/locationApi';

export const useLocations = (): { locations: Location[]; loading: boolean; refetch: () => Promise<void> } => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLocations = async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await locationApi.getAll();
      setLocations(data);
    } catch {
      // Backend may not be running; dropdown will just be empty
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  return { locations, loading, refetch: fetchLocations };
};
