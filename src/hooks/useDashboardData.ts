import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Veranstaltungsstammdaten, Teilnehmerstammdaten, Veranstaltungsanmeldung, Veranstaltungsunterlagen, Kommunikation, Schnellanmeldung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [veranstaltungsstammdaten, setVeranstaltungsstammdaten] = useState<Veranstaltungsstammdaten[]>([]);
  const [teilnehmerstammdaten, setTeilnehmerstammdaten] = useState<Teilnehmerstammdaten[]>([]);
  const [veranstaltungsanmeldung, setVeranstaltungsanmeldung] = useState<Veranstaltungsanmeldung[]>([]);
  const [veranstaltungsunterlagen, setVeranstaltungsunterlagen] = useState<Veranstaltungsunterlagen[]>([]);
  const [kommunikation, setKommunikation] = useState<Kommunikation[]>([]);
  const [schnellanmeldung, setSchnellanmeldung] = useState<Schnellanmeldung[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [veranstaltungsstammdatenData, teilnehmerstammdatenData, veranstaltungsanmeldungData, veranstaltungsunterlagenData, kommunikationData, schnellanmeldungData] = await Promise.all([
        LivingAppsService.getVeranstaltungsstammdaten(),
        LivingAppsService.getTeilnehmerstammdaten(),
        LivingAppsService.getVeranstaltungsanmeldung(),
        LivingAppsService.getVeranstaltungsunterlagen(),
        LivingAppsService.getKommunikation(),
        LivingAppsService.getSchnellanmeldung(),
      ]);
      setVeranstaltungsstammdaten(veranstaltungsstammdatenData);
      setTeilnehmerstammdaten(teilnehmerstammdatenData);
      setVeranstaltungsanmeldung(veranstaltungsanmeldungData);
      setVeranstaltungsunterlagen(veranstaltungsunterlagenData);
      setKommunikation(kommunikationData);
      setSchnellanmeldung(schnellanmeldungData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const veranstaltungsstammdatenMap = useMemo(() => {
    const m = new Map<string, Veranstaltungsstammdaten>();
    veranstaltungsstammdaten.forEach(r => m.set(r.record_id, r));
    return m;
  }, [veranstaltungsstammdaten]);

  const teilnehmerstammdatenMap = useMemo(() => {
    const m = new Map<string, Teilnehmerstammdaten>();
    teilnehmerstammdaten.forEach(r => m.set(r.record_id, r));
    return m;
  }, [teilnehmerstammdaten]);

  return { veranstaltungsstammdaten, setVeranstaltungsstammdaten, teilnehmerstammdaten, setTeilnehmerstammdaten, veranstaltungsanmeldung, setVeranstaltungsanmeldung, veranstaltungsunterlagen, setVeranstaltungsunterlagen, kommunikation, setKommunikation, schnellanmeldung, setSchnellanmeldung, loading, error, fetchAll, veranstaltungsstammdatenMap, teilnehmerstammdatenMap };
}