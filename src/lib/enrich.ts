import type { EnrichedKommunikation, EnrichedSchnellanmeldung, EnrichedVeranstaltungsanmeldung, EnrichedVeranstaltungsunterlagen } from '@/types/enriched';
import type { Kommunikation, Schnellanmeldung, Teilnehmerstammdaten, Veranstaltungsanmeldung, Veranstaltungsstammdaten, Veranstaltungsunterlagen } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: string | undefined, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface VeranstaltungsanmeldungMaps {
  veranstaltungsstammdatenMap: Map<string, Veranstaltungsstammdaten>;
  teilnehmerstammdatenMap: Map<string, Teilnehmerstammdaten>;
}

export function enrichVeranstaltungsanmeldung(
  veranstaltungsanmeldung: Veranstaltungsanmeldung[],
  maps: VeranstaltungsanmeldungMaps
): EnrichedVeranstaltungsanmeldung[] {
  return veranstaltungsanmeldung.map(r => ({
    ...r,
    veranstaltungName: resolveDisplay(r.fields.veranstaltung, maps.veranstaltungsstammdatenMap, 'veranstaltungstitel'),
    teilnehmerName: resolveDisplay(r.fields.teilnehmer, maps.teilnehmerstammdatenMap, 'vorname', 'nachname'),
  }));
}

interface VeranstaltungsunterlagenMaps {
  veranstaltungsstammdatenMap: Map<string, Veranstaltungsstammdaten>;
}

export function enrichVeranstaltungsunterlagen(
  veranstaltungsunterlagen: Veranstaltungsunterlagen[],
  maps: VeranstaltungsunterlagenMaps
): EnrichedVeranstaltungsunterlagen[] {
  return veranstaltungsunterlagen.map(r => ({
    ...r,
    veranstaltungName: resolveDisplay(r.fields.veranstaltung, maps.veranstaltungsstammdatenMap, 'veranstaltungstitel'),
  }));
}

interface KommunikationMaps {
  veranstaltungsstammdatenMap: Map<string, Veranstaltungsstammdaten>;
  teilnehmerstammdatenMap: Map<string, Teilnehmerstammdaten>;
}

export function enrichKommunikation(
  kommunikation: Kommunikation[],
  maps: KommunikationMaps
): EnrichedKommunikation[] {
  return kommunikation.map(r => ({
    ...r,
    veranstaltungName: resolveDisplay(r.fields.veranstaltung, maps.veranstaltungsstammdatenMap, 'veranstaltungstitel'),
    empfaengerName: resolveDisplay(r.fields.empfaenger, maps.teilnehmerstammdatenMap, 'vorname', 'nachname'),
  }));
}

interface SchnellanmeldungMaps {
  veranstaltungsstammdatenMap: Map<string, Veranstaltungsstammdaten>;
}

export function enrichSchnellanmeldung(
  schnellanmeldung: Schnellanmeldung[],
  maps: SchnellanmeldungMaps
): EnrichedSchnellanmeldung[] {
  return schnellanmeldung.map(r => ({
    ...r,
    veranstaltungName: resolveDisplay(r.fields.veranstaltung, maps.veranstaltungsstammdatenMap, 'veranstaltungstitel'),
  }));
}
