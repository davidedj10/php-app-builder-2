import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Material } from '@/types/database';

export function useMaterials() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMaterials = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('materials')
        .select('*')
        .order('cod_mat');

      if (fetchError) throw fetchError;
      setMaterials(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore nel caricamento materiali');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const searchMaterials = useCallback((query: string) => {
    if (!query.trim()) return materials;
    const lowerQuery = query.toLowerCase();
    return materials.filter(
      (m) =>
        m.cod_mat.toLowerCase().includes(lowerQuery) ||
        m.desc_1.toLowerCase().includes(lowerQuery)
    );
  }, [materials]);

  return { materials, loading, error, searchMaterials, refetch: fetchMaterials };
}