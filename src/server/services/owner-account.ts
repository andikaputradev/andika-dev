import { z } from 'zod';
import { systemActor } from '@/server/actor';
import { PASSWORD_MAX, PASSWORD_MIN, type Auth } from '@/server/auth/auth';
import { ConflictError, NotFoundError, validationErrorFromZod } from '@/server/errors';
import type { UnitOfWork } from '@/server/unit-of-work';

const ownerSchema = z.object({
  name: z.string().trim().min(2, 'nama minimal 2 karakter').max(120),
  email: z.string().trim().toLowerCase().pipe(z.email('email tidak valid')),
  password: z
    .string()
    .min(PASSWORD_MIN, `kata sandi minimal ${PASSWORD_MIN} karakter`)
    .max(PASSWORD_MAX, `kata sandi maksimal ${PASSWORD_MAX} karakter`),
});

const resetSchema = ownerSchema.omit({ name: true });

export function createOwnerAccountService({ auth, uow }: { auth: Auth; uow: UnitOfWork }) {
  async function record(action: string, userId: string): Promise<void> {
    await uow.mutate(systemActor('cli'), ({ audit }) => {
      audit({ action, entity: 'auth', entityId: userId });
      return Promise.resolve();
    });
  }

  return {
    create: async (input: { name: string; email: string; password: string }): Promise<void> => {
      const parsed = ownerSchema.safeParse(input);
      if (!parsed.success) throw validationErrorFromZod(parsed.error);
      const { internalAdapter, password } = await auth.$context;
      if ((await internalAdapter.countTotalUsers()) > 0) {
        throw new ConflictError(
          'Akun pemilik sudah ada. Pakai opsi --reset bila kehilangan akses.',
        );
      }
      const hash = await password.hash(parsed.data.password);
      const user = await internalAdapter.createUser(
        { name: parsed.data.name, email: parsed.data.email, emailVerified: true, role: 'owner' },
        { method: 'email-password' },
      );
      await internalAdapter.linkAccount({
        userId: user.id,
        accountId: user.id,
        providerId: 'credential',
        password: hash,
      });
      await record('auth.owner_created', user.id);
    },

    reset: async (input: { email: string; password: string }): Promise<void> => {
      const parsed = resetSchema.safeParse(input);
      if (!parsed.success) throw validationErrorFromZod(parsed.error);
      const { internalAdapter, password, adapter } = await auth.$context;
      const found = await internalAdapter.findUserByEmail(parsed.data.email);
      if (found === null) throw new NotFoundError('Akun pemilik');
      const userId = found.user.id;
      await internalAdapter.updatePassword(userId, await password.hash(parsed.data.password));
      await adapter.deleteMany({
        model: 'twoFactor',
        where: [{ field: 'userId', value: userId }],
      });
      await internalAdapter.updateUser(userId, { twoFactorEnabled: false });
      await internalAdapter.deleteUserSessions(userId);
      await record('auth.owner_reset', userId);
    },
  };
}
