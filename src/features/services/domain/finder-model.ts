interface FinderResult {
  packageName: string;
  price: string;
  duration: string | null;
  href: string;
}

export interface FinderOption {
  id: string;
  service: string;
  label: string;
  notReady: string;
  purposes: { id: string; label: string; result: FinderResult }[];
}

interface FinderAnswers {
  need: string;
  purpose: string;
  ready: boolean;
  packageName: string;
}

export function finderMessage(brand: string, answers: FinderAnswers): string {
  return [
    `Halo ${brand}, ini hasil penentu paket saya.`,
    `Kebutuhan: ${answers.need}.`,
    `Tujuan: ${answers.purpose}.`,
    `Konten dan berkas: ${answers.ready ? 'sudah siap' : 'belum siap'}.`,
    `Paket: ${answers.packageName}.`,
    'Mohon estimasi tertulisnya.',
  ].join(' ');
}
