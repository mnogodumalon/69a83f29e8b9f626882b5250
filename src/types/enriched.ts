import type { Kommunikation, Schnellanmeldung, Veranstaltungsanmeldung, Veranstaltungsunterlagen } from './app';

export type EnrichedVeranstaltungsanmeldung = Veranstaltungsanmeldung & {
  veranstaltungName: string;
  teilnehmerName: string;
};

export type EnrichedVeranstaltungsunterlagen = Veranstaltungsunterlagen & {
  veranstaltungName: string;
};

export type EnrichedKommunikation = Kommunikation & {
  veranstaltungName: string;
  empfaengerName: string;
};

export type EnrichedSchnellanmeldung = Schnellanmeldung & {
  veranstaltungName: string;
};
