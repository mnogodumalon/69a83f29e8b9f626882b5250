import { useState, useEffect } from 'react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import type { Kommunikation, Veranstaltungsstammdaten, Teilnehmerstammdaten } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Plus, Search, FileText } from 'lucide-react';
import { KommunikationDialog } from '@/components/dialogs/KommunikationDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PageShell } from '@/components/PageShell';
import { AI_PHOTO_SCAN } from '@/config/ai-features';
import { displayLookup } from '@/lib/formatters';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function formatDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

export default function KommunikationPage() {
  const [records, setRecords] = useState<Kommunikation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Kommunikation | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Kommunikation | null>(null);
  const [veranstaltungsstammdatenList, setVeranstaltungsstammdatenList] = useState<Veranstaltungsstammdaten[]>([]);
  const [teilnehmerstammdatenList, setTeilnehmerstammdatenList] = useState<Teilnehmerstammdaten[]>([]);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [mainData, veranstaltungsstammdatenData, teilnehmerstammdatenData] = await Promise.all([
        LivingAppsService.getKommunikation(),
        LivingAppsService.getVeranstaltungsstammdaten(),
        LivingAppsService.getTeilnehmerstammdaten(),
      ]);
      setRecords(mainData);
      setVeranstaltungsstammdatenList(veranstaltungsstammdatenData);
      setTeilnehmerstammdatenList(teilnehmerstammdatenData);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(fields: Kommunikation['fields']) {
    await LivingAppsService.createKommunikationEntry(fields);
    await loadData();
    setDialogOpen(false);
  }

  async function handleUpdate(fields: Kommunikation['fields']) {
    if (!editingRecord) return;
    await LivingAppsService.updateKommunikationEntry(editingRecord.record_id, fields);
    await loadData();
    setEditingRecord(null);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await LivingAppsService.deleteKommunikationEntry(deleteTarget.record_id);
    setRecords(prev => prev.filter(r => r.record_id !== deleteTarget.record_id));
    setDeleteTarget(null);
  }

  function getVeranstaltungsstammdatenDisplayName(url?: string) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return veranstaltungsstammdatenList.find(r => r.record_id === id)?.fields.veranstaltungstitel ?? '—';
  }

  function getTeilnehmerstammdatenDisplayName(url?: string) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return teilnehmerstammdatenList.find(r => r.record_id === id)?.fields.vorname ?? '—';
  }

  const filtered = records.filter(r => {
    if (!search) return true;
    const s = search.toLowerCase();
    return Object.values(r.fields).some(v => {
      if (v == null) return false;
      if (Array.isArray(v)) return v.some(item => typeof item === 'object' && item !== null && 'label' in item ? String((item as any).label).toLowerCase().includes(s) : String(item).toLowerCase().includes(s));
      if (typeof v === 'object' && 'label' in (v as any)) return String((v as any).label).toLowerCase().includes(s);
      return String(v).toLowerCase().includes(s);
    });
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <PageShell
      title="Kommunikation"
      subtitle={`${records.length} Kommunikation im System`}
      action={
        <Button onClick={() => setDialogOpen(true)} className="shrink-0">
          <Plus className="h-4 w-4 mr-2" /> Hinzufügen
        </Button>
      }
    >
      <div className="relative w-full max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Kommunikation suchen..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Veranstaltung</TableHead>
              <TableHead>Empfänger</TableHead>
              <TableHead>Kommunikationstyp</TableHead>
              <TableHead>Betreff</TableHead>
              <TableHead>Nachricht</TableHead>
              <TableHead>Versanddatum</TableHead>
              <TableHead>Anhang</TableHead>
              <TableHead className="w-24">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(record => (
              <TableRow key={record.record_id} className="hover:bg-muted/50 transition-colors">
                <TableCell>{getVeranstaltungsstammdatenDisplayName(record.fields.veranstaltung)}</TableCell>
                <TableCell>{getTeilnehmerstammdatenDisplayName(record.fields.empfaenger)}</TableCell>
                <TableCell><Badge variant="secondary">{displayLookup(record.fields.kommunikationstyp)}</Badge></TableCell>
                <TableCell className="font-medium">{record.fields.betreff ?? '—'}</TableCell>
                <TableCell className="max-w-xs"><span className="truncate block">{record.fields.nachrichtentext ?? '—'}</span></TableCell>
                <TableCell className="text-muted-foreground">{formatDate(record.fields.versanddatum)}</TableCell>
                <TableCell>{record.fields.anhang ? <div className="relative h-8 w-8 rounded bg-muted overflow-hidden"><div className="absolute inset-0 flex items-center justify-center"><FileText size={14} className="text-muted-foreground" /></div><img src={record.fields.anhang} alt="" className="relative h-full w-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} /></div> : '—'}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => setEditingRecord(record)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(record)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-16 text-muted-foreground">
                  {search ? 'Keine Ergebnisse gefunden.' : 'Noch keine Kommunikation. Jetzt hinzufügen!'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <KommunikationDialog
        open={dialogOpen || !!editingRecord}
        onClose={() => { setDialogOpen(false); setEditingRecord(null); }}
        onSubmit={editingRecord ? handleUpdate : handleCreate}
        defaultValues={editingRecord?.fields}
        veranstaltungsstammdatenList={veranstaltungsstammdatenList}
        teilnehmerstammdatenList={teilnehmerstammdatenList}
        enablePhotoScan={AI_PHOTO_SCAN['Kommunikation']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Kommunikation löschen"
        description="Soll dieser Eintrag wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden."
      />
    </PageShell>
  );
}