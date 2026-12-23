import type { Page } from '@playwright/test';
import pg from 'pg';
import { siteDatabaseUrl } from '../servers';

const FILL_TIME_MS = 3100;

export async function fakeTurnstile(page: Page, tokens: readonly string[]): Promise<string[]> {
  const requests: string[] = [];
  await page.route('https://challenges.cloudflare.com/**', async (route) => {
    requests.push(route.request().url());
    await route.fulfill({
      contentType: 'text/javascript',
      body: `(() => {
        const tokens = ${JSON.stringify(tokens)};
        let options;
        const solve = () => setTimeout(() => options.callback(tokens.shift() ?? 'habis'), 50);
        window.turnstile = {
          render(element, given) {
            options = given;
            element.textContent = 'Pemeriksaan bot palsu untuk uji';
            solve();
            return 'widget-uji';
          },
          reset: solve,
          remove() {},
        };
        window.turnstileSiap();
      })();`,
    });
  });
  return requests;
}

export function randomPhone(): string {
  return `0812${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`;
}

export function randomNetwork(): string {
  const part = () => String(1 + Math.floor(Math.random() * 254));
  return `198.18.${part()}.${part()}`;
}

export async function fillContactForm(page: Page, phone: string): Promise<void> {
  await page.getByLabel('Nama', { exact: true }).fill('Pengirim Uji');
  await page.getByLabel('Nomor WhatsApp').fill(phone);
  await page.getByLabel('Kebutuhan').selectOption({ label: 'Pembuatan Website' });
  await page
    .getByLabel('Pesan', { exact: true })
    .fill('Pesan uji otomatis dari pengujian ujung ke ujung.');
  await page.getByRole('checkbox', { name: /Saya setuju/ }).check();
  await page.waitForTimeout(FILL_TIME_MS);
}

export async function storedLead(
  phone: string,
): Promise<{ consent_version: string; utm_source: string | null; status: string } | undefined> {
  const client = new pg.Client({ connectionString: siteDatabaseUrl() });
  await client.connect();
  try {
    const { rows } = await client.query<{
      consent_version: string;
      utm_source: string | null;
      status: string;
    }>(
      `select leads.consent_version, leads.utm_source, lead_outbox.status
       from leads join lead_outbox on lead_outbox.lead_id = leads.id
       where leads.whatsapp = $1`,
      [phone.replace(/^0/, '62')],
    );
    return rows[0];
  } finally {
    await client.end();
  }
}
