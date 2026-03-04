// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { Veranstaltungsstammdaten, Teilnehmerstammdaten, Veranstaltungsanmeldung, Veranstaltungsunterlagen, Kommunikation, Schnellanmeldung } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  // Extrahiere die letzten 24 Hex-Zeichen mit Regex
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

/** Upload a file to LivingApps. Returns the file URL for use in record fields. */
export async function uploadFile(file: File | Blob, filename?: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file, filename ?? (file instanceof File ? file.name : 'upload'));
  const res = await fetch(`${API_BASE_URL}/files`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  if (!res.ok) throw new Error(`File upload failed: ${res.status}`);
  const data = await res.json();
  return data.url;
}

export class LivingAppsService {
  // --- VERANSTALTUNGSSTAMMDATEN ---
  static async getVeranstaltungsstammdaten(): Promise<Veranstaltungsstammdaten[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.VERANSTALTUNGSSTAMMDATEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getVeranstaltungsstammdatenEntry(id: string): Promise<Veranstaltungsstammdaten | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.VERANSTALTUNGSSTAMMDATEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createVeranstaltungsstammdatenEntry(fields: Veranstaltungsstammdaten['fields']) {
    return callApi('POST', `/apps/${APP_IDS.VERANSTALTUNGSSTAMMDATEN}/records`, { fields });
  }
  static async updateVeranstaltungsstammdatenEntry(id: string, fields: Partial<Veranstaltungsstammdaten['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.VERANSTALTUNGSSTAMMDATEN}/records/${id}`, { fields });
  }
  static async deleteVeranstaltungsstammdatenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.VERANSTALTUNGSSTAMMDATEN}/records/${id}`);
  }

  // --- TEILNEHMERSTAMMDATEN ---
  static async getTeilnehmerstammdaten(): Promise<Teilnehmerstammdaten[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEILNEHMERSTAMMDATEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getTeilnehmerstammdatenEntry(id: string): Promise<Teilnehmerstammdaten | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEILNEHMERSTAMMDATEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createTeilnehmerstammdatenEntry(fields: Teilnehmerstammdaten['fields']) {
    return callApi('POST', `/apps/${APP_IDS.TEILNEHMERSTAMMDATEN}/records`, { fields });
  }
  static async updateTeilnehmerstammdatenEntry(id: string, fields: Partial<Teilnehmerstammdaten['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.TEILNEHMERSTAMMDATEN}/records/${id}`, { fields });
  }
  static async deleteTeilnehmerstammdatenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.TEILNEHMERSTAMMDATEN}/records/${id}`);
  }

  // --- VERANSTALTUNGSANMELDUNG ---
  static async getVeranstaltungsanmeldung(): Promise<Veranstaltungsanmeldung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.VERANSTALTUNGSANMELDUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getVeranstaltungsanmeldungEntry(id: string): Promise<Veranstaltungsanmeldung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.VERANSTALTUNGSANMELDUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createVeranstaltungsanmeldungEntry(fields: Veranstaltungsanmeldung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.VERANSTALTUNGSANMELDUNG}/records`, { fields });
  }
  static async updateVeranstaltungsanmeldungEntry(id: string, fields: Partial<Veranstaltungsanmeldung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.VERANSTALTUNGSANMELDUNG}/records/${id}`, { fields });
  }
  static async deleteVeranstaltungsanmeldungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.VERANSTALTUNGSANMELDUNG}/records/${id}`);
  }

  // --- VERANSTALTUNGSUNTERLAGEN ---
  static async getVeranstaltungsunterlagen(): Promise<Veranstaltungsunterlagen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.VERANSTALTUNGSUNTERLAGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getVeranstaltungsunterlagenEntry(id: string): Promise<Veranstaltungsunterlagen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.VERANSTALTUNGSUNTERLAGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createVeranstaltungsunterlagenEntry(fields: Veranstaltungsunterlagen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.VERANSTALTUNGSUNTERLAGEN}/records`, { fields });
  }
  static async updateVeranstaltungsunterlagenEntry(id: string, fields: Partial<Veranstaltungsunterlagen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.VERANSTALTUNGSUNTERLAGEN}/records/${id}`, { fields });
  }
  static async deleteVeranstaltungsunterlagenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.VERANSTALTUNGSUNTERLAGEN}/records/${id}`);
  }

  // --- KOMMUNIKATION ---
  static async getKommunikation(): Promise<Kommunikation[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.KOMMUNIKATION}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getKommunikationEntry(id: string): Promise<Kommunikation | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.KOMMUNIKATION}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createKommunikationEntry(fields: Kommunikation['fields']) {
    return callApi('POST', `/apps/${APP_IDS.KOMMUNIKATION}/records`, { fields });
  }
  static async updateKommunikationEntry(id: string, fields: Partial<Kommunikation['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.KOMMUNIKATION}/records/${id}`, { fields });
  }
  static async deleteKommunikationEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.KOMMUNIKATION}/records/${id}`);
  }

  // --- SCHNELLANMELDUNG ---
  static async getSchnellanmeldung(): Promise<Schnellanmeldung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHNELLANMELDUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getSchnellanmeldungEntry(id: string): Promise<Schnellanmeldung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHNELLANMELDUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createSchnellanmeldungEntry(fields: Schnellanmeldung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.SCHNELLANMELDUNG}/records`, { fields });
  }
  static async updateSchnellanmeldungEntry(id: string, fields: Partial<Schnellanmeldung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.SCHNELLANMELDUNG}/records/${id}`, { fields });
  }
  static async deleteSchnellanmeldungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.SCHNELLANMELDUNG}/records/${id}`);
  }

}