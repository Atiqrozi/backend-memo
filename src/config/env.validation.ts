export function validateEnvironment(config: Record<string, unknown>) {
  for (const name of ['MONGODB_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']) {
    if (typeof config[name] !== 'string' || !config[name]) throw new Error(`Environment variable ${name} wajib diisi`);
  }
  for (const name of ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']) {
    if (String(config[name]).length < 32) throw new Error(`${name} minimal 32 karakter`);
  }
  const rounds = Number(config.BCRYPT_SALT_ROUNDS ?? 12);
  if (!Number.isInteger(rounds) || rounds < 10 || rounds > 15) throw new Error('BCRYPT_SALT_ROUNDS harus 10-15');
  return { ...config, PORT: Number(config.PORT ?? 3000), BCRYPT_SALT_ROUNDS: rounds };
}
