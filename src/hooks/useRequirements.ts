import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Requirement, RequirementItem } from '@/types/database';

export function useRequirements() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequirements = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('requirements')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setRequirements(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore nel caricamento fabbisogni');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequirements();
  }, [fetchRequirements]);

  const createRequirement = async (name: string, description?: string) => {
    const { data, error } = await supabase
      .from('requirements')
      .insert({ name, description })
      .select()
      .single();

    if (error) throw error;
    await fetchRequirements();
    return data;
  };

  const deleteRequirement = async (id: string) => {
    const { error } = await supabase
      .from('requirements')
      .delete()
      .eq('id', id);

    if (error) throw error;
    await fetchRequirements();
  };

  const updateRequirement = async (id: string, name: string, description?: string) => {
    const { error } = await supabase
      .from('requirements')
      .update({ name, description })
      .eq('id', id);

    if (error) throw error;
    await fetchRequirements();
  };

  return { requirements, loading, error, createRequirement, deleteRequirement, updateRequirement, refetch: fetchRequirements };
}

export function useRequirementItems(requirementId: string | null) {
  const [items, setItems] = useState<RequirementItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchItems = useCallback(async () => {
    if (!requirementId) {
      setItems([]);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('requirement_items')
      .select(`
        *,
        material:materials(*)
      `)
      .eq('requirement_id', requirementId)
      .order('created_at');

    if (!error && data) {
      setItems(data.map(item => ({
        ...item,
        material: item.material as RequirementItem['material']
      })));
    }
    setLoading(false);
  }, [requirementId]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const addItem = async (materialId: string, quantity: number = 1) => {
    if (!requirementId) return;
    
    // Check if item already exists
    const existing = items.find(i => i.material_id === materialId);
    if (existing) {
      await updateItemQuantity(existing.id, existing.quantity + quantity);
      return;
    }

    const { error } = await supabase
      .from('requirement_items')
      .insert({ requirement_id: requirementId, material_id: materialId, quantity });

    if (error) throw error;
    await fetchItems();
  };

  const updateItemQuantity = async (itemId: string, quantity: number) => {
    const { error } = await supabase
      .from('requirement_items')
      .update({ quantity })
      .eq('id', itemId);

    if (error) throw error;
    await fetchItems();
  };

  const removeItem = async (itemId: string) => {
    const { error } = await supabase
      .from('requirement_items')
      .delete()
      .eq('id', itemId);

    if (error) throw error;
    await fetchItems();
  };

  const addGroupItems = async (groupId: string, multiplier: number = 1) => {
    if (!requirementId) return;

    const { data: groupItems } = await supabase
      .from('material_group_items')
      .select('material_id, quantity')
      .eq('group_id', groupId);

    if (!groupItems) return;

    for (const item of groupItems) {
      await addItem(item.material_id, (item.quantity ?? 1) * multiplier);
    }
  };

  return { items, loading, addItem, updateItemQuantity, removeItem, addGroupItems, refetch: fetchItems };
}