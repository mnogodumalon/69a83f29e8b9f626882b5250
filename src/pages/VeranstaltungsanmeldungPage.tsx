import { useState, useEffect } from 'react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import type { Veranstaltungsanmeldung, Veranstaltungsstammdaten, Teilnehmerstammdaten } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Plus, Search } from 'lucide-react';
import { VeranstaltungsanmeldungDialog } from '@/components/dialogs/VeranstaltungsanmeldungDialog';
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

export default function VeranstaltungsanmeldungPage() {
  const [records, setRecords] = useState<Veranstaltungsanmeldung[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Veranstaltungsanmeldung | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Veranstaltungsanmeldung | null>(null);
  const [veranstaltungsstammdatenList, setVeranstaltungsstammdatenList] = useState<Veranstaltungsstammdaten[]>([]);
  const [teilnehmerstammdatenList, setTeilnehmerstammdatenList] = useState<Teilnehmerstammdaten[]>([]);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [mainData, veranstaltungsstammdatenData, teilnehmerstammdatenData] = await Promise.all([
        LivingAppsService.getVeranstaltungsanmeldung(),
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

  async function handleCreate(fields: Veranstaltungsanmeldung['fields']) {
    await LivingAppsService.createVeranstaltungsanmeldungEntry(fields);
    await loadData();
    setDialogOpen(false);
  }

  async function handleUpdate(fields: Veranstaltungsanmeldung['fields']) {
    if (!editingRecord) return;
    await LivingAppsService.updateVeranstaltungsanmeldungEntry(editingRecord.record_id, fields);
    await loadData();
    setEditingRecord(null);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await LivingAppsService.deleteVeranstaltungsanmeldungEntry(deleteTarget.record_id);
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
      title="Veranstaltungsanmeldung"
      subtitle={`${records.length} Veranstaltungsanmeldung im System`}
      action={
        <Button onClick={() => setDialogOpen(true)} className="shrink-0">
          <Plus className="h-4 w-4 mr-2" /> Hinzufügen
        </Button>
      }
    >
      <div className="relative w-full max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Veranstaltungsanmeldung suchen..."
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
              <TableHead>Teilnehmer</TableHead>
              <TableHead>Anmeldedatum</TableHead>
              <TableHead>Anmeldestatus</TableHead>
              <TableHead>Besondere Anforderungen</TableHead>
              <TableHead>Interne Notizen</TableHead>
              <TableHead className="w-24">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(record => (
              <TableRow key={record.record_id} className="hover:bg-muted/50 transition-colors">
                <TableCell>{getVeranstaltungsstammdatenDisplayName(record.fields.veranstaltung)}</TableCell>
                <TableCell>{getTeilnehmerstammdatenDisplayName(record.fields.teilnehmer)}</TableCell>
                <TableCell className="text-muted-foreground">{formatDate(record.fields.anmeldedatum)}</TableCell>
                <TableCell><Badge variant="secondary">{displayLookup(record.fields.anmeldestatus)}</Badge></TableCell>
                <TableCell className="max-w-xs"><span className="truncate block">{record.fields.besondere_anforderungen ?? '—'}</span></TableCell>
                <TableCell className="max-w-xs"><span className="truncate block">{record.fields.notizen ?? '—'}</span></TableCell>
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
                <TableCell colSpan={7} className="text-center py-16 text-muted-foreground">
                  {search ? 'Keine Ergebnisse gefunden.' : 'Noch keine Veranstaltungsanmeldung. Jetzt hinzufügen!'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <VeranstaltungsanmeldungDialog
        open={dialogOpen || !!editingRecord}
        onClose={() => { setDialogOpen(false); setEditingRecord(null); }}
        onSubmit={editingRecord ? handleUpdate : handleCreate}
        defaultValues={editingRecord?.fields}
        veranstaltungsstammdatenList={veranstaltungsstammdatenList}
        teilnehmerstammdatenList={teilnehmerstammdatenList}
        enablePhotoScan={AI_PHOTO_SCAN['Veranstaltungsanmeldung']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Veranstaltungsanmeldung löschen"
        description="Soll dieser Eintrag wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden."
      />
    </PageShell>
  );
}