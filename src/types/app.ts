// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Veranstaltungsstammdaten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltungstitel?: string;
    beschreibung?: string;
    veranstaltungsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    anmeldefrist?: string; // Format: YYYY-MM-DD oder ISO String
    maximale_teilnehmerzahl?: number;
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
  };
}

export interface Teilnehmerstammdaten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
    telefon?: string;
    organisation?: string;
    position?: string;
  };
}

export interface Veranstaltungsanmeldung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltung?: string; // applookup -> URL zu 'Veranstaltungsstammdaten' Record
    teilnehmer?: string; // applookup -> URL zu 'Teilnehmerstammdaten' Record
    anmeldedatum?: string; // Format: YYYY-MM-DD oder ISO String
    anmeldestatus?: 'angemeldet' | 'bestaetigt' | 'warteliste' | 'storniert';
    besondere_anforderungen?: string;
    notizen?: string;
  };
}

export interface Veranstaltungsunterlagen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltung?: string; // applookup -> URL zu 'Veranstaltungsstammdaten' Record
    dokumenttitel?: string;
    dokumentbeschreibung?: string;
    dokumenttyp?: 'programm' | 'praesentation' | 'handout' | 'teilnehmerliste' | 'zertifikat' | 'sonstiges';
    dokument?: string;
    upload_datum?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export interface Kommunikation {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltung?: string; // applookup -> URL zu 'Veranstaltungsstammdaten' Record
    empfaenger?: string; // applookup -> URL zu 'Teilnehmerstammdaten' Record
    kommunikationstyp?: 'anmeldebestaetigung' | 'erinnerung' | 'update' | 'dokumentenversand' | 'absage' | 'allgemeine_info';
    betreff?: string;
    nachrichtentext?: string;
    versanddatum?: string; // Format: YYYY-MM-DD oder ISO String
    anhang?: string;
  };
}

export interface Schnellanmeldung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltung?: string; // applookup -> URL zu 'Veranstaltungsstammdaten' Record
    vorname?: string;
    nachname?: string;
    email?: string;
    telefon?: string;
    organisation?: string;
    position?: string;
    besondere_anforderungen?: string;
    notizen?: string;
  };
}

export const APP_IDS = {
  VERANSTALTUNGSSTAMMDATEN: '69a83ea227c2ab6b6e72dfeb',
  TEILNEHMERSTAMMDATEN: '69a83ea966036d30ae07a85f',
  VERANSTALTUNGSANMELDUNG: '69a83eaaf8f1dcbbb47138a6',
  VERANSTALTUNGSUNTERLAGEN: '69a83eaa596c21029f9e2a57',
  KOMMUNIKATION: '69a83eab6d3919f1e95b9edf',
  SCHNELLANMELDUNG: '69a83eabba788e49a5c7dd22',
} as const;

// Helper Types for creating new records
export type CreateVeranstaltungsstammdaten = Veranstaltungsstammdaten['fields'];
export type CreateTeilnehmerstammdaten = Teilnehmerstammdaten['fields'];
export type CreateVeranstaltungsanmeldung = Veranstaltungsanmeldung['fields'];
export type CreateVeranstaltungsunterlagen = Veranstaltungsunterlagen['fields'];
export type CreateKommunikation = Kommunikation['fields'];
export type CreateSchnellanmeldung = Schnellanmeldung['fields'];