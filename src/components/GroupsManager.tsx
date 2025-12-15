import { useState } from 'react';
import { Plus, Trash2, Edit2, Package, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useGroups, useGroupItems } from '@/hooks/useGroups';
import { useMaterials } from '@/hooks/useMaterials';
import { MaterialSearch } from './MaterialSearch';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function GroupsManager() {
  const { groups, loading, createGroup, deleteGroup, updateGroup } = useGroups();
  const { materials } = useMaterials();
  const { toast } = useToast();

  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingGroup, setEditingGroup] = useState<{ id: string; name: string; description: string } | null>(null);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');

  const { items, addItem, updateItemQuantity, removeItem } = useGroupItems(selectedGroupId);

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    try {
      await createGroup(newGroupName, newGroupDesc || undefined);
      setShowCreateDialog(false);
      setNewGroupName('');
      setNewGroupDesc('');
      toast({ title: 'Gruppo creato' });
    } catch {
      toast({ title: 'Errore', description: 'Impossibile creare il gruppo', variant: 'destructive' });
    }
  };

  const handleUpdateGroup = async () => {
    if (!editingGroup || !editingGroup.name.trim()) return;
    try {
      await updateGroup(editingGroup.id, editingGroup.name, editingGroup.description || undefined);
      setShowEditDialog(false);
      setEditingGroup(null);
      toast({ title: 'Gruppo aggiornato' });
    } catch {
      toast({ title: 'Errore', description: 'Impossibile aggiornare il gruppo', variant: 'destructive' });
    }
  };

  const handleDeleteGroup = async () => {
    if (!editingGroup) return;
    try {
      await deleteGroup(editingGroup.id);
      if (selectedGroupId === editingGroup.id) setSelectedGroupId(null);
      setShowDeleteDialog(false);
      setEditingGroup(null);
      toast({ title: 'Gruppo eliminato' });
    } catch {
      toast({ title: 'Errore', description: 'Impossibile eliminare il gruppo', variant: 'destructive' });
    }
  };

  const handleAddMaterial = async (material: { id: string }) => {
    try {
      await addItem(material.id, 1);
      toast({ title: 'Materiale aggiunto al gruppo' });
    } catch {
      toast({ title: 'Errore', description: 'Materiale già presente o errore', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Caricamento gruppi...</div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Groups List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Gruppi</h3>
          <Button size="sm" onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-1" />
            Nuovo
          </Button>
        </div>

        <div className="space-y-2">
          {groups.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p>Nessun gruppo creato</p>
              <p className="text-sm">Crea un gruppo per organizzare i materiali</p>
            </div>
          ) : (
            groups.map((group) => (
              <div
                key={group.id}
                className={cn(
                  'p-3 border rounded-lg cursor-pointer transition-all',
                  selectedGroupId === group.id
                    ? 'border-primary bg-accent'
                    : 'hover:border-muted-foreground/30'
                )}
                onClick={() => setSelectedGroupId(group.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{group.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingGroup({ id: group.id, name: group.name, description: group.description || '' });
                        setShowEditDialog(true);
                      }}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingGroup({ id: group.id, name: group.name, description: group.description || '' });
                        setShowDeleteDialog(true);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
                {group.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{group.description}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Group Details */}
      <div className="lg:col-span-2 space-y-4">
        {selectedGroupId ? (
          <>
            <div>
              <h3 className="font-semibold mb-2">Aggiungi materiale al gruppo</h3>
              <MaterialSearch materials={materials} onSelect={handleAddMaterial} />
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">Materiali nel gruppo ({items.length})</h3>
              {items.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border rounded-lg">
                  <p>Nessun materiale nel gruppo</p>
                  <p className="text-sm">Usa la ricerca sopra per aggiungerne</p>
                </div>
              ) : (
                <div className="border rounded-lg divide-y">
                  {items.map((item) => (
                    <div key={item.id} className="p-3 flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono">
                            {item.material?.cod_mat}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground truncate mt-1">
                          {item.material?.desc_1}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateItemQuantity(item.id, parseInt(e.target.value) || 1)}
                          className="w-20 text-center"
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Seleziona un gruppo per vedere i dettagli</p>
            </div>
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuovo Gruppo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Nome del gruppo"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
            />
            <Input
              placeholder="Descrizione (opzionale)"
              value={newGroupDesc}
              onChange={(e) => setNewGroupDesc(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Annulla
            </Button>
            <Button onClick={handleCreateGroup}>Crea</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifica Gruppo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Nome del gruppo"
              value={editingGroup?.name || ''}
              onChange={(e) => setEditingGroup((prev) => prev ? { ...prev, name: e.target.value } : null)}
            />
            <Input
              placeholder="Descrizione (opzionale)"
              value={editingGroup?.description || ''}
              onChange={(e) => setEditingGroup((prev) => prev ? { ...prev, description: e.target.value } : null)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Annulla
            </Button>
            <Button onClick={handleUpdateGroup}>Salva</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Elimina Gruppo</AlertDialogTitle>
            <AlertDialogDescription>
              Sei sicuro di voler eliminare il gruppo "{editingGroup?.name}"? Questa azione non può essere annullata.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annulla</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteGroup} className="bg-destructive text-destructive-foreground">
              Elimina
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}