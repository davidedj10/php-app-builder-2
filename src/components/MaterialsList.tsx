import { useState } from 'react';
import { Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Material } from '@/types/database';
import { cn } from '@/lib/utils';

interface MaterialsListProps {
  materials: Material[];
  loading: boolean;
}

type SortField = 'cod_mat' | 'desc_1' | 'stato_desc';
type SortDirection = 'asc' | 'desc';

export function MaterialsList({ materials, loading }: MaterialsListProps) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('cod_mat');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [stateFilters, setStateFilters] = useState<Set<string>>(new Set());

  const uniqueStates = [...new Set(materials.map((m) => m.stato_desc).filter(Boolean))];

  const filteredAndSorted = materials
    .filter((m) => {
      const matchesSearch =
        !search ||
        m.cod_mat.toLowerCase().includes(search.toLowerCase()) ||
        m.desc_1.toLowerCase().includes(search.toLowerCase());
      const matchesState = stateFilters.size === 0 || (m.stato_desc && stateFilters.has(m.stato_desc));
      return matchesSearch && matchesState;
    })
    .sort((a, b) => {
      const aVal = a[sortField] || '';
      const bVal = b[sortField] || '';
      const cmp = aVal.localeCompare(bVal);
      return sortDirection === 'asc' ? cmp : -cmp;
    });

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? (
      <ChevronUp className="h-4 w-4" />
    ) : (
      <ChevronDown className="h-4 w-4" />
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Caricamento materiali...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca per codice o descrizione..."
            className="pl-9"
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              Stato
              {stateFilters.size > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {stateFilters.size}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72 max-h-80 overflow-y-auto">
            {uniqueStates.map((state) => (
              <DropdownMenuCheckboxItem
                key={state}
                checked={stateFilters.has(state!)}
                onCheckedChange={(checked) => {
                  const next = new Set(stateFilters);
                  if (checked) {
                    next.add(state!);
                  } else {
                    next.delete(state!);
                  }
                  setStateFilters(next);
                }}
              >
                <span className="truncate">{state}</span>
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="text-sm text-muted-foreground">
        {filteredAndSorted.length} di {materials.length} materiali
      </div>

      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left p-3 font-medium">
                  <button
                    onClick={() => toggleSort('cod_mat')}
                    className="flex items-center gap-1 hover:text-foreground"
                  >
                    Codice
                    <SortIcon field="cod_mat" />
                  </button>
                </th>
                <th className="text-left p-3 font-medium">
                  <button
                    onClick={() => toggleSort('desc_1')}
                    className="flex items-center gap-1 hover:text-foreground"
                  >
                    Descrizione
                    <SortIcon field="desc_1" />
                  </button>
                </th>
                <th className="text-left p-3 font-medium">
                  <button
                    onClick={() => toggleSort('stato_desc')}
                    className="flex items-center gap-1 hover:text-foreground"
                  >
                    Stato
                    <SortIcon field="stato_desc" />
                  </button>
                </th>
                <th className="text-left p-3 font-medium">Contratto</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSorted.slice(0, 100).map((material) => (
                <tr key={material.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-mono text-sm font-medium">{material.cod_mat}</td>
                  <td className="p-3 max-w-md">{material.desc_1}</td>
                  <td className="p-3">
                    <Badge
                      variant={
                        material.stato_desc?.includes('nuovo')
                          ? 'default'
                          : material.stato_desc?.includes('obsoleto')
                          ? 'secondary'
                          : material.stato_desc?.includes('Annullato')
                          ? 'destructive'
                          : 'outline'
                      }
                      className="text-xs whitespace-nowrap"
                    >
                      {material.stato_desc || '-'}
                    </Badge>
                  </td>
                  <td className="p-3 text-xs text-muted-foreground max-w-xs truncate">
                    {material.stato_contratto || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredAndSorted.length > 100 && (
          <div className="p-3 text-center text-sm text-muted-foreground bg-muted/30">
            Mostrati i primi 100 risultati. Usa la ricerca per raffinare.
          </div>
        )}
      </div>
    </div>
  );
}