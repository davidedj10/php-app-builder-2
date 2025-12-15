import * as XLSX from 'xlsx';
import type { RequirementItem } from '@/types/database';

export function exportRequirementToExcel(
  requirementName: string,
  items: RequirementItem[]
) {
  const data = items.map((item) => ({
    'Cod. Materiale': item.material?.cod_mat || '',
    'Descrizione': item.material?.desc_1 || '',
    'Quantità': item.quantity,
    'U.M.': 'PZ',
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Fabbisogno');

  // Set column widths
  ws['!cols'] = [
    { wch: 15 },
    { wch: 50 },
    { wch: 12 },
    { wch: 8 },
  ];

  const fileName = `${requirementName.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, fileName);
}