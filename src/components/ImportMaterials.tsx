import { useState } from 'react';
import { Upload, Check, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

// Material data extracted from the Excel file
const MATERIALS_DATA = [
  { cod_mat: "785/0300", desc_1: "Bobina Tipo \"E\" PER CORDE 785/142 E 208", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "786/0660", desc_1: "Bobina del rele' di apertura", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "786/1230", desc_1: "CATENACCI DI BLOCCO ELETTRICI BOBINA 125", stato_desc: "Annullato (cod.10)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "786/5890", desc_1: "Rele' di sgancio (senza bobina)", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "786/9820", desc_1: "Rocchetto della bobina sgancio,", stato_desc: "Annullato (cod.10)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "794/2800", desc_1: "RELE' AUSILIARI CON BOBINA A 125A 144Vcc", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "794/2810", desc_1: "RELE' AUSILIARI CON BOBINA A 110A 125Vcc", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "794/7610", desc_1: "ELETTROVALVOLE SENZA BOBINA", stato_desc: "Annullato (cod.10)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "794/9640", desc_1: "relè ist. POKSF10-A230-GB bobina 230Vca", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "795/0160", desc_1: "astuccio TZA202692B per bobina chiusura", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/0170", desc_1: "astuccio bobina ritenuta dis. OTE 9768/1", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/0180", desc_1: "astuccio bobina chiusura dis. OTE 9769/1", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/0190", desc_1: "astuccio bobina ritenuta dis. OTE 9770/1", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/0490", desc_1: "bobina di chiusura C.G.E. tipo JRM 30 A", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/0510", desc_1: "bobina ritenuta x C.G.E. tipo JRM 30 A1", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/1160", desc_1: "Bobina di minima tensione per extrarapid", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/2420", desc_1: "bobina chiusura int. extr. IRA 3033", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/2440", desc_1: "bobina di ritenuta int. extr. IRA 3033", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/2690", desc_1: "morsetto giuntafilo bobina di ritenuta", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/5140", desc_1: "isolazione bobina soffio dis. OTE 5105", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/5180", desc_1: "TELERRUTTORE TRIPOLARE CON BOBINA 220 V", stato_desc: "Annullato (cod.10)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "795/5410", desc_1: "tappo amm. bobina soffio dis. 5121 pos 1", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/6030", desc_1: "bobina x sganciatore minima tensione", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/6070", desc_1: "Bobina x magnete chiusura per AEG S2003", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/6090", desc_1: "sganciatore minima tensione senza bobina", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/6570", desc_1: "Supporto isolante per bobina di minima t", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/6600", desc_1: "Piastrina isolante tra magnete e bobina", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/6700", desc_1: "Angolare di sostegno della bobina di min", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/7030", desc_1: "assieme bobina soffio ant. TZA5452DR1", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "795/7150", desc_1: "bobina di soffio a dis. OTE 5309", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "803/3510", desc_1: "CAVO Cu RIGIDO 2,5 MMQ- SU BOBINA", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "803/3520", desc_1: "CAVO Cu RIGIDO 4 MMQ- SU BOBINA", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "805/0100", desc_1: "Bobina Cavo CAN-BUS Drop da 50m", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "805/0120", desc_1: "Bobina Cavo CAN-BUS Dorsale da 50m", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "819/0190", desc_1: "BOBINA BLOCCO AD INNESTO", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "819/0200", desc_1: "BOBINA BLOCCO A MORSETTIERA FRONTALE", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "819/0210", desc_1: "BOBINA BLOCCO PER C.I.", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "824/2980", desc_1: "BOBINA COMPLETA DI AVVOLGIMENTO PER FS55", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione decentrata (cod.09)" },
  { cod_mat: "838/2060", desc_1: "BOBINA PER ELETTROMAGNETI A 144 V", stato_desc: "Annullato (cod.10)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "842/1400", desc_1: "CUSTODIA BOBINA", stato_desc: "obsoleto ad esaurimento (cod.03)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "842/4630", desc_1: "BOBINA SG. LANCIO CORR. COD.TD4300000003", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "CONTRATTO ATTIVO" },
  { cod_mat: "905/4320", desc_1: "TELERUTTORE 4KW 3RT1016-1BW41 CON BOBINA", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "905/4480", desc_1: "BOBINA CASTEL HM2 220V CON CONNETTORE IP", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "905/5540", desc_1: "BOBINA PUPINIZZAZIONE PER GRUPPI F1-F8", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "CONTRATTO ATTIVO" },
  { cod_mat: "905/5550", desc_1: "BOBINA PUPINIZZAZIONE PER GRUPPI F1-F6", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "CONTRATTO ATTIVO" },
  { cod_mat: "907/1490", desc_1: "INTERR. SEZ. XS160NN 4P IU (SOLO BOBINA", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "908/8080", desc_1: "BOBINA DI APERTURA A LANCIO DI CORRENTE", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "909/2080", desc_1: "Bobina-MN 220/240Vca NSX100/630", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
  { cod_mat: "909/4840", desc_1: "QDT BOBINA DI APERTURA", stato_desc: "nuovo o riparato (cod.00)", stato_contratto: "negoziazione accentrata (cod.01)" },
];

interface ImportMaterialsProps {
  onImportComplete: () => void;
}

export function ImportMaterials({ onImportComplete }: ImportMaterialsProps) {
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleImport = async () => {
    setImporting(true);
    setError(null);

    try {
      // Check if materials already exist
      const { count } = await supabase
        .from('materials')
        .select('*', { count: 'exact', head: true });

      if (count && count > 0) {
        setImported(true);
        toast({ title: 'Materiali già importati', description: `${count} materiali presenti nel database` });
        onImportComplete();
        return;
      }

      // Insert materials in batches
      const batchSize = 50;
      for (let i = 0; i < MATERIALS_DATA.length; i += batchSize) {
        const batch = MATERIALS_DATA.slice(i, i + batchSize);
        const { error: insertError } = await supabase
          .from('materials')
          .insert(batch);

        if (insertError) throw insertError;
      }

      setImported(true);
      toast({ title: 'Importazione completata', description: `${MATERIALS_DATA.length} materiali importati` });
      onImportComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore durante l\'importazione');
      toast({ title: 'Errore', description: 'Impossibile importare i materiali', variant: 'destructive' });
    } finally {
      setImporting(false);
    }
  };

  if (imported) {
    return (
      <div className="flex items-center gap-2 text-success">
        <Check className="h-4 w-4" />
        <span className="text-sm">Materiali importati</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Button onClick={handleImport} disabled={importing} size="sm" variant="outline">
        {importing ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Importazione...
          </>
        ) : (
          <>
            <Upload className="h-4 w-4 mr-2" />
            Importa materiali demo
          </>
        )}
      </Button>
      {error && (
        <div className="flex items-center gap-2 text-destructive text-sm">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}
    </div>
  );
}