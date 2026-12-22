import { accounts, sessions, twoFactors, users, verifications } from './schema';

export const authSchema = {
  user: users,
  session: sessions,
  account: accounts,
  verification: verifications,
  twoFactor: twoFactors,
};
