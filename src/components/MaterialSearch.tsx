import { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { Material } from '@/types/database';
import { cn } from '@/lib/utils';

interface MaterialSearchProps {
  materials: Material[];
  onSelect: (material: Material) => void;
  placeholder?: string;
  className?: string;
}

export function MaterialSearch({
  materials,
  onSelect,
  placeholder = 'Cerca per codice o nome...',
  className,
}: MaterialSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filteredMaterials = query.trim()
    ? materials
        .filter(
          (m) =>
            m.cod_mat.toLowerCase().includes(query.toLowerCase()) ||
            m.desc_1.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 50)
    : [];

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query]);

  const handleSelect = (material: Material) => {
    onSelect(material);
    setQuery('');
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || filteredMaterials.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredMaterials.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case 'Enter':
        e.preventDefault();
        handleSelect(filteredMaterials[highlightedIndex]);
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };

  return (
    <div className={cn('relative', className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="pl-9 pr-9"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && filteredMaterials.length > 0 && (
        <div
          ref={listRef}
          className="absolute z-50 top-full left-0 right-0 mt-1 max-h-72 overflow-y-auto bg-popover border border-border rounded-md shadow-lg scrollbar-thin animate-fade-in"
        >
          {filteredMaterials.map((material, index) => (
            <button
              key={material.id}
              onClick={() => handleSelect(material)}
              className={cn(
                'w-full px-3 py-2.5 text-left flex flex-col gap-0.5 border-b border-border/50 last:border-0 transition-colors',
                index === highlightedIndex
                  ? 'bg-accent text-accent-foreground'
                  : 'hover:bg-muted'
              )}
            >
              <span className="font-mono text-sm font-medium">{material.cod_mat}</span>
              <span className="text-sm text-muted-foreground line-clamp-1">
                {material.desc_1}
              </span>
            </button>
          ))}
        </div>
      )}

      {isOpen && query && filteredMaterials.length === 0 && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 p-4 text-center text-sm text-muted-foreground bg-popover border border-border rounded-md shadow-lg">
          Nessun materiale trovato
        </div>
      )}
    </div>
  );
}