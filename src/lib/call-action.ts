import { unstable_rethrow } from 'next/navigation';
import type { ActionResult } from './action-result';

export async function callAction<Output>(
  work: () => Promise<ActionResult<Output>>,
): Promise<ActionResult<Output>> {
  try {
    return await work();
  } catch (error) {
    unstable_rethrow(error);
    return {
      ok: false,
      error: {
        code: 'INTERNAL',
        message: navigator.onLine
          ? 'Server tidak memberi jawaban. Isian Anda tetap ada; coba lagi.'
          : 'Koneksi internet terputus. Isian Anda tetap ada; coba lagi setelah tersambung.',
      },
    };
  }
}
