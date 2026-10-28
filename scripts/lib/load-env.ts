export function loadLocalEnv(): void {
  try {
    process.loadEnvFile('.env');
  } catch (error) {
    const isMissingFile = error instanceof Error && 'code' in error && error.code === 'ENOENT';
    if (!isMissingFile) {
      throw error;
    }
  }
}
