import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { createAuth } from '../src/server/auth/auth';
import { createDatabase } from '../src/server/db/database';
import { AppError, ValidationError } from '../src/server/errors';
import { createOwnerAccountService } from '../src/server/services/owner-account';
import { createUnitOfWork } from '../src/server/unit-of-work';
import { loadLocalEnv } from './lib/load-env';

loadLocalEnv();

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
const secret = process.env.BETTER_AUTH_SECRET;
const baseUrl = process.env.BETTER_AUTH_URL;
if (!url || !secret || !baseUrl) {
  console.error('DATABASE_URL_UNPOOLED, BETTER_AUTH_SECRET, dan BETTER_AUTH_URL wajib diisi.');
  process.exit(1);
}
if (!process.stdin.isTTY) {
  console.error(
    'Jalankan langsung di terminal agar kata sandi tidak tercatat di riwayat perintah.',
  );
  process.exit(1);
}

let muted = false;
const output = new Writable({
  write(chunk: Buffer, _encoding, done) {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
const prompt = createInterface({ input: process.stdin, output, terminal: true });

async function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  muted = true;
  const answer = await prompt.question('');
  muted = false;
  process.stdout.write('\n');
  return answer;
}

const reset = process.argv.includes('--reset');
const { db, close } = createDatabase(url, { max: 1 });
try {
  const service = createOwnerAccountService({
    auth: createAuth({ db, secret, baseUrl }),
    uow: createUnitOfWork(db, { invalidate: () => undefined }),
  });
  console.log(`Basis data: ${new URL(url).host}`);
  const name = reset ? '' : await prompt.question('Nama pemilik: ');
  const email = await prompt.question('Email: ');
  const password = await askHidden('Kata sandi (minimal 14 karakter, tidak ditampilkan): ');
  if ((await askHidden('Ulangi kata sandi: ')) !== password) {
    throw new ValidationError({ password: ['kata sandi tidak sama'] });
  }
  if (reset) {
    await service.reset({ email, password });
    console.log('Kata sandi diganti, TOTP dinonaktifkan, dan semua sesi dicabut.');
  } else {
    await service.create({ name, email, password });
    console.log('Akun pemilik dibuat.');
  }
  console.log('Masuk ke /admin/masuk lalu aktifkan TOTP.');
} catch (error) {
  if (error instanceof ValidationError) {
    console.error(Object.values(error.fieldErrors).flat().join('\n'));
  } else {
    console.error(error instanceof AppError ? error.publicMessage : error);
  }
  process.exitCode = 1;
} finally {
  prompt.close();
  await close();
}
