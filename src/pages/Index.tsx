import { useState, useEffect } from 'react';
import { Package, FileSpreadsheet, Database, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MaterialsList } from '@/components/MaterialsList';
import { GroupsManager } from '@/components/GroupsManager';
import { RequirementsManager } from '@/components/RequirementsManager';
import { ImportMaterials } from '@/components/ImportMaterials';
import { useMaterials } from '@/hooks/useMaterials';
import { cn } from '@/lib/utils';

type Tab = 'materials' | 'groups' | 'requirements';

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'materials', label: 'Materiali', icon: <Database className="h-4 w-4" /> },
  { id: 'groups', label: 'Gruppi', icon: <Package className="h-4 w-4" /> },
  { id: 'requirements', label: 'Fabbisogni', icon: <FileSpreadsheet className="h-4 w-4" /> },
];

export default function Index() {
  const [activeTab, setActiveTab] = useState<Tab>('materials');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { materials, loading, refetch } = useMaterials();

  useEffect(() => {
    document.title = 'Gestionale Fabbisogni Materiali';
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b bg-card sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <Package className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Gestionale Fabbisogni</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">Gestione materiali e fabbisogni</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {tabs.map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab(tab.id)}
                className={cn('gap-2', activeTab === tab.id && 'bg-accent text-accent-foreground')}
              >
                {tab.icon}
                {tab.label}
              </Button>
            ))}
          </nav>

          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <Menu className="h-5 w-5" />
          </Button>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden border-t px-4 py-2 flex gap-1">
            {tabs.map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => { setActiveTab(tab.id); setMobileMenuOpen(false); }}
                className={cn('flex-1 gap-2', activeTab === tab.id && 'bg-accent text-accent-foreground')}
              >
                {tab.icon}
              </Button>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1 container mx-auto px-4 py-6">
        {materials.length === 0 && !loading && (
          <div className="mb-6 p-4 bg-accent/50 border border-accent rounded-lg flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="font-medium">Nessun materiale nel database</p>
              <p className="text-sm text-muted-foreground">Importa i materiali demo per iniziare</p>
            </div>
            <ImportMaterials onImportComplete={refetch} />
          </div>
        )}

        <div className="animate-fade-in">
          {activeTab === 'materials' && <MaterialsList materials={materials} loading={loading} />}
          {activeTab === 'groups' && <GroupsManager />}
          {activeTab === 'requirements' && <RequirementsManager />}
        </div>
      </main>

      <footer className="border-t py-4 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Gestionale Fabbisogni Materiali • {new Date().getFullYear()}
        </div>
      </footer>
    </div>
  );
}