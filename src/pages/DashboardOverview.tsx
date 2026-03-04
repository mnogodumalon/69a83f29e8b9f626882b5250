import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichVeranstaltungsanmeldung, enrichVeranstaltungsunterlagen, enrichKommunikation } from '@/lib/enrich';
import type { Veranstaltungsstammdaten, Veranstaltungsanmeldung, Veranstaltungsunterlagen, Kommunikation } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { formatDate } from '@/lib/formatters';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Calendar, Users, FileText, MessageSquare, Plus, Pencil, Trash2, MapPin, Clock, ChevronRight, X, UserPlus, CheckCircle2, Clock3, XCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';
import { VeranstaltungsstammdatenDialog } from '@/components/dialogs/VeranstaltungsstammdatenDialog';
import { VeranstaltungsanmeldungDialog } from '@/components/dialogs/VeranstaltungsanmeldungDialog';
import { SchnellanmeldungDialog } from '@/components/dialogs/SchnellanmeldungDialog';

type TabKey = 'anmeldungen' | 'unterlagen' | 'kommunikation';

const STATUS_CONFIG: Record<string, { label: string; icon: React.ReactNode; className: string }> = {
  angemeldet: { label: 'Angemeldet', icon: <Clock3 size={12} />, className: 'bg-amber-100 text-amber-700 border-amber-200' },
  bestaetigt: { label: 'Bestätigt', icon: <CheckCircle2 size={12} />, className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  warteliste: { label: 'Warteliste', icon: <AlertTriangle size={12} />, className: 'bg-blue-100 text-blue-700 border-blue-200' },
  storniert: { label: 'Storniert', icon: <XCircle size={12} />, className: 'bg-red-100 text-red-700 border-red-200' },
};

const DOK_COLORS: Record<string, string> = {
  programm: 'bg-violet-100 text-violet-700',
  praesentation: 'bg-indigo-100 text-indigo-700',
  handout: 'bg-cyan-100 text-cyan-700',
  teilnehmerliste: 'bg-emerald-100 text-emerald-700',
  zertifikat: 'bg-amber-100 text-amber-700',
  sonstiges: 'bg-slate-100 text-slate-600',
};

const KOMM_COLORS: Record<string, string> = {
  anmeldebestaetigung: 'bg-emerald-100 text-emerald-700',
  erinnerung: 'bg-amber-100 text-amber-700',
  update: 'bg-blue-100 text-blue-700',
  dokumentenversand: 'bg-violet-100 text-violet-700',
  absage: 'bg-red-100 text-red-700',
  allgemeine_info: 'bg-slate-100 text-slate-600',
};

const KOMM_LABELS: Record<string, string> = {
  anmeldebestaetigung: 'Anmeldebestätigung',
  erinnerung: 'Erinnerung',
  update: 'Update',
  dokumentenversand: 'Dokumentenversand',
  absage: 'Absage',
  allgemeine_info: 'Allgemeine Info',
};

const DOK_LABELS: Record<string, string> = {
  programm: 'Programm',
  praesentation: 'Präsentation',
  handout: 'Handout',
  teilnehmerliste: 'Teilnehmerliste',
  zertifikat: 'Zertifikat',
  sonstiges: 'Sonstiges',
};

export default function DashboardOverview() {
  const {
    veranstaltungsstammdaten,
    teilnehmerstammdaten,
    veranstaltungsanmeldung,
    veranstaltungsunterlagen,
    kommunikation,
    veranstaltungsstammdatenMap,
    teilnehmerstammdatenMap,
    loading,
    error,
    fetchAll,
  } = useDashboardData();

  // All hooks BEFORE early returns
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('anmeldungen');
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [editEvent, setEditEvent] = useState<Veranstaltungsstammdaten | null>(null);
  const [deleteEventTarget, setDeleteEventTarget] = useState<Veranstaltungsstammdaten | null>(null);
  const [anmeldungDialogOpen, setAnmeldungDialogOpen] = useState(false);
  const [editAnmeldung, setEditAnmeldung] = useState<Veranstaltungsanmeldung | null>(null);
  const [deleteAnmeldungTarget, setDeleteAnmeldungTarget] = useState<Veranstaltungsanmeldung | null>(null);
  const [schnellanmeldungDialogOpen, setSchnellanmeldungDialogOpen] = useState(false);

  const enrichedAnmeldungen = useMemo(
    () => enrichVeranstaltungsanmeldung(veranstaltungsanmeldung, { veranstaltungsstammdatenMap, teilnehmerstammdatenMap }),
    [veranstaltungsanmeldung, veranstaltungsstammdatenMap, teilnehmerstammdatenMap]
  );
  const enrichedUnterlagen = useMemo(
    () => enrichVeranstaltungsunterlagen(veranstaltungsunterlagen, { veranstaltungsstammdatenMap }),
    [veranstaltungsunterlagen, veranstaltungsstammdatenMap]
  );
  const enrichedKomm = useMemo(
    () => enrichKommunikation(kommunikation, { veranstaltungsstammdatenMap, teilnehmerstammdatenMap }),
    [kommunikation, veranstaltungsstammdatenMap, teilnehmerstammdatenMap]
  );

  const selectedEvent = useMemo(
    () => selectedEventId ? veranstaltungsstammdaten.find(e => e.record_id === selectedEventId) ?? null : null,
    [selectedEventId, veranstaltungsstammdaten]
  );

  const eventAnmeldungen = useMemo(
    () => enrichedAnmeldungen.filter(a => extractRecordId(a.fields.veranstaltung) === selectedEventId),
    [enrichedAnmeldungen, selectedEventId]
  );
  const eventUnterlagen = useMemo(
    () => enrichedUnterlagen.filter(u => extractRecordId(u.fields.veranstaltung) === selectedEventId),
    [enrichedUnterlagen, selectedEventId]
  );
  const eventKomm = useMemo(
    () => enrichedKomm.filter(k => extractRecordId(k.fields.veranstaltung) === selectedEventId),
    [enrichedKomm, selectedEventId]
  );

  const stats = useMemo(() => {
    const total = veranstaltungsstammdaten.length;
    const today = new Date();
    const upcoming = veranstaltungsstammdaten.filter(e => {
      if (!e.fields.veranstaltungsdatum) return false;
      return new Date(e.fields.veranstaltungsdatum) >= today;
    }).length;
    const confirmed = veranstaltungsanmeldung.filter(a => {
      const s = a.fields.anmeldestatus;
      return s === 'bestaetigt';
    }).length;
    const totalReg = veranstaltungsanmeldung.length;
    return { total, upcoming, confirmed, totalReg };
  }, [veranstaltungsstammdaten, veranstaltungsanmeldung]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const handleCreateEvent = async (fields: Veranstaltungsstammdaten['fields']) => {
    await LivingAppsService.createVeranstaltungsstammdatenEntry(fields);
    fetchAll();
  };

  const handleEditEvent = async (fields: Veranstaltungsstammdaten['fields']) => {
    if (!editEvent) return;
    await LivingAppsService.updateVeranstaltungsstammdatenEntry(editEvent.record_id, fields);
    fetchAll();
  };

  const handleDeleteEvent = async () => {
    if (!deleteEventTarget) return;
    await LivingAppsService.deleteVeranstaltungsstammdatenEntry(deleteEventTarget.record_id);
    if (selectedEventId === deleteEventTarget.record_id) setSelectedEventId(null);
    fetchAll();
    setDeleteEventTarget(null);
  };

  const handleCreateAnmeldung = async (fields: Veranstaltungsanmeldung['fields']) => {
    const enrichedFields = {
      ...fields,
      veranstaltung: selectedEventId ? createRecordUrl(APP_IDS.VERANSTALTUNGSSTAMMDATEN, selectedEventId) : fields.veranstaltung,
    };
    await LivingAppsService.createVeranstaltungsanmeldungEntry(enrichedFields);
    fetchAll();
  };

  const handleEditAnmeldung = async (fields: Veranstaltungsanmeldung['fields']) => {
    if (!editAnmeldung) return;
    await LivingAppsService.updateVeranstaltungsanmeldungEntry(editAnmeldung.record_id, fields);
    fetchAll();
  };

  const handleDeleteAnmeldung = async () => {
    if (!deleteAnmeldungTarget) return;
    await LivingAppsService.deleteVeranstaltungsanmeldungEntry(deleteAnmeldungTarget.record_id);
    fetchAll();
    setDeleteAnmeldungTarget(null);
  };

  const handleCreateSchnellanmeldung = async (fields: any) => {
    const enrichedFields = {
      ...fields,
      veranstaltung: selectedEventId ? createRecordUrl(APP_IDS.VERANSTALTUNGSSTAMMDATEN, selectedEventId) : fields.veranstaltung,
    };
    await LivingAppsService.createSchnellanmeldungEntry(enrichedFields);
    fetchAll();
  };

  const isUpcoming = (e: Veranstaltungsstammdaten) => {
    if (!e.fields.veranstaltungsdatum) return false;
    return new Date(e.fields.veranstaltungsdatum) >= new Date();
  };

  const sortedEvents = [...veranstaltungsstammdaten].sort((a, b) => {
    const da = a.fields.veranstaltungsdatum ? new Date(a.fields.veranstaltungsdatum).getTime() : 0;
    const db = b.fields.veranstaltungsdatum ? new Date(b.fields.veranstaltungsdatum).getTime() : 0;
    return da - db;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Veranstaltungen</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Übersicht und Verwaltung aller Events</p>
        </div>
        <Button
          onClick={() => { setEditEvent(null); setEventDialogOpen(true); }}
          className="gap-2"
        >
          <Plus size={16} />
          Neue Veranstaltung
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Veranstaltungen"
          value={String(stats.total)}
          description="Gesamt"
          icon={<Calendar size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Bevorstehend"
          value={String(stats.upcoming)}
          description="Zukünftige Events"
          icon={<Clock size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Anmeldungen"
          value={String(stats.totalReg)}
          description="Gesamt"
          icon={<Users size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Bestätigt"
          value={String(stats.confirmed)}
          description="Bestätigte Teilnehmer"
          icon={<CheckCircle2 size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Main: Event List + Detail */}
      <div className="flex gap-4 min-h-[600px]">
        {/* Event List */}
        <div className="w-full lg:w-80 shrink-0 space-y-2">
          {sortedEvents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center">
              <Calendar size={32} className="mx-auto mb-3 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Noch keine Veranstaltungen</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() => { setEditEvent(null); setEventDialogOpen(true); }}
              >
                <Plus size={14} className="mr-1" /> Erstellen
              </Button>
            </div>
          ) : (
            sortedEvents.map(event => {
              const regCount = enrichedAnmeldungen.filter(a => extractRecordId(a.fields.veranstaltung) === event.record_id).length;
              const maxPax = event.fields.maximale_teilnehmerzahl ?? 0;
              const fillRatio = maxPax > 0 ? Math.min(regCount / maxPax, 1) : 0;
              const upcoming = isUpcoming(event);
              const isSelected = selectedEventId === event.record_id;

              return (
                <div
                  key={event.record_id}
                  onClick={() => setSelectedEventId(isSelected ? null : event.record_id)}
                  className={`group cursor-pointer rounded-2xl border p-4 transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border bg-card hover:border-primary/40 hover:bg-accent/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {event.fields.veranstaltungstitel ?? 'Ohne Titel'}
                      </p>
                      {event.fields.veranstaltungsdatum && (
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Clock size={11} />
                          {formatDate(event.fields.veranstaltungsdatum)}
                        </p>
                      )}
                      {(event.fields.stadt || event.fields.strasse) && (
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1 truncate">
                          <MapPin size={11} />
                          {[event.fields.strasse, event.fields.hausnummer, event.fields.stadt].filter(Boolean).join(' ')}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${upcoming ? 'border-emerald-300 text-emerald-700 bg-emerald-50' : 'border-slate-200 text-slate-500 bg-slate-50'}`}>
                        {upcoming ? 'Bevorstehend' : 'Vergangen'}
                      </Badge>
                    </div>
                  </div>

                  {/* Capacity bar */}
                  {maxPax > 0 && (
                    <div className="mt-2">
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>{regCount} Anmeldungen</span>
                        <span>max. {maxPax}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${fillRatio >= 1 ? 'bg-red-500' : fillRatio >= 0.8 ? 'bg-amber-500' : 'bg-primary'}`}
                          style={{ width: `${fillRatio * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-muted-foreground">{regCount} Teilnehmer</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                      <button
                        className="p-1 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                        onClick={() => { setEditEvent(event); setEventDialogOpen(true); }}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        className="p-1 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteEventTarget(event)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <ChevronRight size={14} className={`text-muted-foreground transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Detail Panel */}
        <div className="flex-1 min-w-0">
          {!selectedEvent ? (
            <div className="h-full rounded-2xl border border-dashed border-border flex flex-col items-center justify-center p-8 text-center">
              <Calendar size={40} className="text-muted-foreground/30 mb-3" />
              <p className="font-medium text-muted-foreground">Veranstaltung auswählen</p>
              <p className="text-sm text-muted-foreground/60 mt-1">Klicken Sie links auf eine Veranstaltung, um Details zu sehen</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card overflow-hidden h-full flex flex-col">
              {/* Event Header */}
              <div className="px-5 py-4 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      {selectedEvent.fields.veranstaltungstitel ?? 'Ohne Titel'}
                    </h2>
                    <div className="flex flex-wrap items-center gap-3 mt-1">
                      {selectedEvent.fields.veranstaltungsdatum && (
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Clock size={13} />
                          {formatDate(selectedEvent.fields.veranstaltungsdatum)}
                        </span>
                      )}
                      {selectedEvent.fields.anmeldefrist && (
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <AlertTriangle size={13} />
                          Frist: {formatDate(selectedEvent.fields.anmeldefrist)}
                        </span>
                      )}
                      {(selectedEvent.fields.stadt || selectedEvent.fields.strasse) && (
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin size={13} />
                          {[selectedEvent.fields.strasse, selectedEvent.fields.hausnummer, selectedEvent.fields.postleitzahl, selectedEvent.fields.stadt].filter(Boolean).join(' ')}
                        </span>
                      )}
                    </div>
                    {selectedEvent.fields.beschreibung && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{selectedEvent.fields.beschreibung}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { setEditEvent(selectedEvent); setEventDialogOpen(true); }}
                    >
                      <Pencil size={13} className="mr-1" /> Bearbeiten
                    </Button>
                    <button
                      className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground"
                      onClick={() => setSelectedEventId(null)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-border px-5">
                {([
                  { key: 'anmeldungen' as TabKey, label: 'Anmeldungen', icon: <Users size={14} />, count: eventAnmeldungen.length },
                  { key: 'unterlagen' as TabKey, label: 'Unterlagen', icon: <FileText size={14} />, count: eventUnterlagen.length },
                  { key: 'kommunikation' as TabKey, label: 'Kommunikation', icon: <MessageSquare size={14} />, count: eventKomm.length },
                ]).map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === tab.key
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-auto p-4">
                {activeTab === 'anmeldungen' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        {eventAnmeldungen.length} Teilnehmer
                        {selectedEvent.fields.maximale_teilnehmerzahl && ` / max. ${selectedEvent.fields.maximale_teilnehmerzahl}`}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSchnellanmeldungDialogOpen(true)}
                          className="text-xs h-7 px-2 gap-1"
                        >
                          <UserPlus size={12} /> Schnellanmeldung
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => { setEditAnmeldung(null); setAnmeldungDialogOpen(true); }}
                          className="text-xs h-7 px-2 gap-1"
                        >
                          <Plus size={12} /> Anmeldung
                        </Button>
                      </div>
                    </div>

                    {eventAnmeldungen.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border p-8 text-center">
                        <Users size={28} className="mx-auto mb-2 text-muted-foreground/30" />
                        <p className="text-sm text-muted-foreground">Noch keine Anmeldungen</p>
                      </div>
                    ) : (
                      eventAnmeldungen.map(anm => {
                        const status = anm.fields.anmeldestatus ?? 'angemeldet';
                        const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.angemeldet;
                        return (
                          <div key={anm.record_id} className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-xs font-semibold text-primary">
                                {anm.teilnehmerName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{anm.teilnehmerName || '—'}</p>
                              <p className="text-xs text-muted-foreground">{anm.fields.anmeldedatum ? formatDate(anm.fields.anmeldedatum) : '—'}</p>
                            </div>
                            <span className={`flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-full border ${cfg.className}`}>
                              {cfg.icon}
                              {cfg.label}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                className="p-1 rounded hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                                onClick={() => { setEditAnmeldung(anm); setAnmeldungDialogOpen(true); }}
                              >
                                <Pencil size={12} />
                              </button>
                              <button
                                className="p-1 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                                onClick={() => setDeleteAnmeldungTarget(anm)}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {activeTab === 'unterlagen' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{eventUnterlagen.length} Dokumente</p>
                    </div>
                    {eventUnterlagen.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border p-8 text-center">
                        <FileText size={28} className="mx-auto mb-2 text-muted-foreground/30" />
                        <p className="text-sm text-muted-foreground">Noch keine Unterlagen</p>
                      </div>
                    ) : (
                      eventUnterlagen.map(dok => {
                        const typ = typeof dok.fields.dokumenttyp === 'string' ? dok.fields.dokumenttyp : '';
                        return (
                          <div key={dok.record_id} className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${DOK_COLORS[typ] ?? 'bg-slate-100 text-slate-600'}`}>
                              <FileText size={15} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{dok.fields.dokumenttitel ?? '—'}</p>
                              <p className="text-xs text-muted-foreground">{dok.fields.dokumentbeschreibung ?? ''}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${DOK_COLORS[typ] ?? 'bg-slate-100 text-slate-600'}`}>
                                {DOK_LABELS[typ] ?? typ}
                              </span>
                              {dok.fields.dokument && (
                                <a
                                  href={dok.fields.dokument}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-primary hover:underline"
                                >
                                  Öffnen
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {activeTab === 'kommunikation' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{eventKomm.length} Nachrichten</p>
                    </div>
                    {eventKomm.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border p-8 text-center">
                        <MessageSquare size={28} className="mx-auto mb-2 text-muted-foreground/30" />
                        <p className="text-sm text-muted-foreground">Noch keine Kommunikation</p>
                      </div>
                    ) : (
                      eventKomm.map(msg => {
                        const typ = typeof msg.fields.kommunikationstyp === 'string' ? msg.fields.kommunikationstyp : '';
                        return (
                          <div key={msg.record_id} className="rounded-xl border border-border bg-background px-4 py-3 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${KOMM_COLORS[typ] ?? 'bg-slate-100 text-slate-600'}`}>
                                  {KOMM_LABELS[typ] ?? typ}
                                </span>
                                <span className="text-sm font-medium text-foreground truncate">{msg.fields.betreff ?? '—'}</span>
                              </div>
                              <span className="text-xs text-muted-foreground shrink-0">
                                {msg.fields.versanddatum ? formatDate(msg.fields.versanddatum) : ''}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">An: {msg.empfaengerName || '—'}</p>
                            {msg.fields.nachrichtentext && (
                              <p className="text-xs text-muted-foreground line-clamp-2">{msg.fields.nachrichtentext}</p>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <VeranstaltungsstammdatenDialog
        open={eventDialogOpen}
        onClose={() => { setEventDialogOpen(false); setEditEvent(null); }}
        onSubmit={async (fields) => {
          if (editEvent) {
            await handleEditEvent(fields);
          } else {
            await handleCreateEvent(fields);
          }
        }}
        defaultValues={editEvent?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['Veranstaltungsstammdaten']}
      />

      <VeranstaltungsanmeldungDialog
        open={anmeldungDialogOpen}
        onClose={() => { setAnmeldungDialogOpen(false); setEditAnmeldung(null); }}
        onSubmit={async (fields) => {
          if (editAnmeldung) {
            await handleEditAnmeldung(fields);
          } else {
            await handleCreateAnmeldung(fields);
          }
        }}
        defaultValues={
          editAnmeldung
            ? {
                ...editAnmeldung.fields,
                veranstaltung: editAnmeldung.fields.veranstaltung,
              }
            : selectedEventId
              ? { veranstaltung: createRecordUrl(APP_IDS.VERANSTALTUNGSSTAMMDATEN, selectedEventId) }
              : undefined
        }
        veranstaltungsstammdatenList={veranstaltungsstammdaten}
        teilnehmerstammdatenList={teilnehmerstammdaten}
        enablePhotoScan={AI_PHOTO_SCAN['Veranstaltungsanmeldung']}
      />

      <SchnellanmeldungDialog
        open={schnellanmeldungDialogOpen}
        onClose={() => setSchnellanmeldungDialogOpen(false)}
        onSubmit={async (fields) => { await handleCreateSchnellanmeldung(fields); }}
        defaultValues={selectedEventId ? { veranstaltung: createRecordUrl(APP_IDS.VERANSTALTUNGSSTAMMDATEN, selectedEventId) } : undefined}
        veranstaltungsstammdatenList={veranstaltungsstammdaten}
        enablePhotoScan={AI_PHOTO_SCAN['Schnellanmeldung']}
      />

      <ConfirmDialog
        open={!!deleteEventTarget}
        title="Veranstaltung löschen"
        description={`Möchten Sie "${deleteEventTarget?.fields.veranstaltungstitel ?? 'diese Veranstaltung'}" wirklich löschen?`}
        onConfirm={handleDeleteEvent}
        onClose={() => setDeleteEventTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteAnmeldungTarget}
        title="Anmeldung löschen"
        description="Möchten Sie diese Anmeldung wirklich löschen?"
        onConfirm={handleDeleteAnmeldung}
        onClose={() => setDeleteAnmeldungTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="flex gap-4">
        <div className="w-80 space-y-2">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
        <Skeleton className="flex-1 h-[500px] rounded-2xl" />
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
