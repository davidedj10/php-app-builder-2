import { useState } from 'react';
import { Plus, Minus, Trash2, Edit2, FileSpreadsheet, ChevronRight, Download, Package } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useRequirements, useRequirementItems } from '@/hooks/useRequirements';
import { useGroups } from '@/hooks/useGroups';
import { useMaterials } from '@/hooks/useMaterials';
import { MaterialSearch } from './MaterialSearch';
import { exportRequirementToExcel } from '@/lib/exportExcel';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function RequirementsManager() {
  const { requirements, loading, createRequirement, deleteRequirement, updateRequirement } = useRequirements();
  const { groups } = useGroups();
  const { materials } = useMaterials();
  const { toast } = useToast();

  const [selectedRequirementId, setSelectedRequirementId] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingRequirement, setEditingRequirement] = useState<{ id: string; name: string; description: string } | null>(null);
const [newReqName, setNewReqName] = useState('');
  const [newReqDesc, setNewReqDesc] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [groupQuantity, setGroupQuantity] = useState(1);

  const { items, addItem, updateItemQuantity, removeItem, addGroupItems } = useRequirementItems(selectedRequirementId);

  const selectedRequirement = requirements.find((r) => r.id === selectedRequirementId);

  const handleCreateRequirement = async () => {
    if (!newReqName.trim()) return;
    try {
      const created = await createRequirement(newReqName, newReqDesc || undefined);
      setSelectedRequirementId(created.id);
      setShowCreateDialog(false);
      setNewReqName('');
      setNewReqDesc('');
      toast({ title: 'Fabbisogno creato' });
    } catch {
      toast({ title: 'Errore', description: 'Impossibile creare il fabbisogno', variant: 'destructive' });
    }
  };

  const handleUpdateRequirement = async () => {
    if (!editingRequirement || !editingRequirement.name.trim()) return;
    try {
      await updateRequirement(editingRequirement.id, editingRequirement.name, editingRequirement.description || undefined);
      setShowEditDialog(false);
      setEditingRequirement(null);
      toast({ title: 'Fabbisogno aggiornato' });
    } catch {
      toast({ title: 'Errore', description: 'Impossibile aggiornare', variant: 'destructive' });
    }
  };

  const handleDeleteRequirement = async () => {
    if (!editingRequirement) return;
    try {
      await deleteRequirement(editingRequirement.id);
      if (selectedRequirementId === editingRequirement.id) setSelectedRequirementId(null);
      setShowDeleteDialog(false);
      setEditingRequirement(null);
      toast({ title: 'Fabbisogno eliminato' });
    } catch {
      toast({ title: 'Errore', description: 'Impossibile eliminare', variant: 'destructive' });
    }
  };

  const handleAddMaterial = async (material: { id: string }) => {
    try {
      await addItem(material.id, 1);
      toast({ title: 'Materiale aggiunto' });
    } catch {
      toast({ title: 'Errore', variant: 'destructive' });
    }
  };

  const handleAddGroup = async () => {
    if (!selectedGroupId) return;
    try {
      await addGroupItems(selectedGroupId, groupQuantity);
      toast({ title: `Gruppo aggiunto x${groupQuantity} al fabbisogno` });
      setGroupQuantity(1);
      setSelectedGroupId(null);
    } catch {
      toast({ title: 'Errore', variant: 'destructive' });
    }
  };

  const handleExport = () => {
    if (!selectedRequirement || items.length === 0) {
      toast({ title: 'Nessun materiale da esportare', variant: 'destructive' });
      return;
    }
    exportRequirementToExcel(selectedRequirement.name, items);
    toast({ title: 'File Excel scaricato' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Caricamento fabbisogni...</div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Requirements List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Fabbisogni</h3>
          <Button size="sm" onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-1" />
            Nuovo
          </Button>
        </div>

        <div className="space-y-2">
          {requirements.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileSpreadsheet className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p>Nessun fabbisogno</p>
              <p className="text-sm">Crea il tuo primo fabbisogno</p>
            </div>
          ) : (
            requirements.map((req) => (
              <div
                key={req.id}
                className={cn(
                  'p-3 border rounded-lg cursor-pointer transition-all',
                  selectedRequirementId === req.id
                    ? 'border-primary bg-accent'
                    : 'hover:border-muted-foreground/30'
                )}
                onClick={() => setSelectedRequirementId(req.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{req.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingRequirement({ id: req.id, name: req.name, description: req.description || '' });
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
                        setEditingRequirement({ id: req.id, name: req.name, description: req.description || '' });
                        setShowDeleteDialog(true);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
                {req.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{req.description}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(req.created_at).toLocaleDateString('it-IT')}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Requirement Details */}
      <div className="lg:col-span-2 space-y-4">
        {selectedRequirementId ? (
          <>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">{selectedRequirement?.name}</h3>
              <Button onClick={handleExport} disabled={items.length === 0}>
                <Download className="h-4 w-4 mr-2" />
                Esporta Excel
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Aggiungi materiale</label>
                <MaterialSearch materials={materials} onSelect={handleAddMaterial} />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Aggiungi da gruppo</label>
                <div className="flex gap-2">
                  <Select value={selectedGroupId || ''} onValueChange={setSelectedGroupId}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Seleziona gruppo..." />
                    </SelectTrigger>
                    <SelectContent>
                      {groups.map((group) => (
                        <SelectItem key={group.id} value={group.id}>
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4" />
                            {group.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-1 border rounded-md px-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => setGroupQuantity(Math.max(1, groupQuantity - 1))}
                      disabled={groupQuantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center font-medium">{groupQuantity}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => setGroupQuantity(groupQuantity + 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button onClick={handleAddGroup} disabled={!selectedGroupId}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Materiali nel fabbisogno ({items.length})</h4>
              {items.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border rounded-lg">
                  <p>Nessun materiale</p>
                  <p className="text-sm">Aggiungi materiali singoli o da un gruppo</p>
                </div>
              ) : (
                <div className="border rounded-lg divide-y max-h-96 overflow-y-auto scrollbar-thin">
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
              <FileSpreadsheet className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Seleziona un fabbisogno o creane uno nuovo</p>
            </div>
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuovo Fabbisogno</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Nome del fabbisogno"
              value={newReqName}
              onChange={(e) => setNewReqName(e.target.value)}
            />
            <Input
              placeholder="Descrizione (opzionale)"
              value={newReqDesc}
              onChange={(e) => setNewReqDesc(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Annulla
            </Button>
            <Button onClick={handleCreateRequirement}>Crea</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifica Fabbisogno</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Nome"
              value={editingRequirement?.name || ''}
              onChange={(e) => setEditingRequirement((prev) => prev ? { ...prev, name: e.target.value } : null)}
            />
            <Input
              placeholder="Descrizione (opzionale)"
              value={editingRequirement?.description || ''}
              onChange={(e) => setEditingRequirement((prev) => prev ? { ...prev, description: e.target.value } : null)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Annulla
            </Button>
            <Button onClick={handleUpdateRequirement}>Salva</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Elimina Fabbisogno</AlertDialogTitle>
            <AlertDialogDescription>
              Sei sicuro di voler eliminare "{editingRequirement?.name}"? Questa azione non può essere annullata.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annulla</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRequirement} className="bg-destructive text-destructive-foreground">
              Elimina
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}