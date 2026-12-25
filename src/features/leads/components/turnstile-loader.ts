interface TurnstileOptions {
  sitekey: string;
  action: string;
  language: string;
  theme: 'light' | 'dark';
  size: 'flexible';
  'response-field': boolean;
  callback: (token: string) => void;
  'expired-callback': () => void;
  'timeout-callback': () => void;
  'error-callback': () => boolean;
}

export interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileOptions) => string | null | undefined;
  reset: (widget: string) => void;
  remove: (widget: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
    turnstileSiap?: () => void;
  }
}

const SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=turnstileSiap';
const LOAD_TIMEOUT_MS = 15_000;

let pending: Promise<TurnstileApi> | undefined;

export function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile !== undefined) return Promise.resolve(window.turnstile);
  pending ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      pending = undefined;
      script.remove();
      reject(new Error('Turnstile gagal dimuat'));
    };
    const timer = window.setTimeout(fail, LOAD_TIMEOUT_MS);
    window.turnstileSiap = () => {
      window.clearTimeout(timer);
      if (window.turnstile === undefined) fail();
      else resolve(window.turnstile);
    };
    script.src = SCRIPT_URL;
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timer);
      fail();
    };
    document.head.append(script);
  });
  return pending;
}
