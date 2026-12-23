export function sendBeacon(endpoint: string, body: unknown): void {
  navigator.sendBeacon(endpoint, new Blob([JSON.stringify(body)], { type: 'application/json' }));
}
