import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { MaterialGroup, MaterialGroupItem } from '@/types/database';

export function useGroups() {
  const [groups, setGroups] = useState<MaterialGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('material_groups')
        .select('*')
        .order('name');

      if (fetchError) throw fetchError;
      setGroups(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore nel caricamento gruppi');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const createGroup = async (name: string, description?: string) => {
    const { data, error } = await supabase
      .from('material_groups')
      .insert({ name, description })
      .select()
      .single();

    if (error) throw error;
    await fetchGroups();
    return data;
  };

  const deleteGroup = async (id: string) => {
    const { error } = await supabase
      .from('material_groups')
      .delete()
      .eq('id', id);

    if (error) throw error;
    await fetchGroups();
  };

  const updateGroup = async (id: string, name: string, description?: string) => {
    const { error } = await supabase
      .from('material_groups')
      .update({ name, description })
      .eq('id', id);

    if (error) throw error;
    await fetchGroups();
  };

  return { groups, loading, error, createGroup, deleteGroup, updateGroup, refetch: fetchGroups };
}

export function useGroupItems(groupId: string | null) {
  const [items, setItems] = useState<MaterialGroupItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchItems = useCallback(async () => {
    if (!groupId) {
      setItems([]);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('material_group_items')
      .select(`
        *,
        material:materials(*)
      `)
      .eq('group_id', groupId)
      .order('created_at');

    if (!error && data) {
      setItems(data.map(item => ({
        ...item,
        material: item.material as MaterialGroupItem['material']
      })));
    }
    setLoading(false);
  }, [groupId]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const addItem = async (materialId: string, quantity: number = 1) => {
    if (!groupId) return;
    const { error } = await supabase
      .from('material_group_items')
      .insert({ group_id: groupId, material_id: materialId, quantity });

    if (error) throw error;
    await fetchItems();
  };

  const updateItemQuantity = async (itemId: string, quantity: number) => {
    const { error } = await supabase
      .from('material_group_items')
      .update({ quantity })
      .eq('id', itemId);

    if (error) throw error;
    await fetchItems();
  };

  const removeItem = async (itemId: string) => {
    const { error } = await supabase
      .from('material_group_items')
      .delete()
      .eq('id', itemId);

    if (error) throw error;
    await fetchItems();
  };

  return { items, loading, addItem, updateItemQuantity, removeItem, refetch: fetchItems };
}