const VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const EMAILS = 'https://api.resend.com/emails';
const verdicts = {
  'XXXX.DUMMY.TOKEN.XXXX': { success: true, 'error-codes': [] },
  'token-basi': { success: false, 'error-codes': ['timeout-or-duplicate'] },
};
const refused = { success: false, 'error-codes': ['invalid-input-response'] };

const realFetch = globalThis.fetch;
const liveTurnstile = process.env.E2E_LIVE_TURNSTILE === '1';

globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  if (url === EMAILS) return Response.json({ id: 'surel-uji' });
  if (url === VERIFY && !liveTurnstile) {
    const { response } = JSON.parse(String(init?.body));
    return Response.json(verdicts[response] ?? refused);
  }
  return realFetch(input, init);
};
