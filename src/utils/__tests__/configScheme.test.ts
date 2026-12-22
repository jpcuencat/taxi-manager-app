const cargar = (dev: boolean, scheme?: string): string => {
  jest.resetModules();
  (global as any).__DEV__ = dev;
  delete process.env.EXPO_PUBLIC_API_SCHEME;
  if (scheme) process.env.EXPO_PUBLIC_API_SCHEME = scheme;
  return require('../config').API_BASE_URL;
};

describe('protocolo de la API', () => {
  afterAll(() => {
    delete process.env.EXPO_PUBLIC_API_SCHEME;
    (global as any).__DEV__ = true;
  });

  it('usa http en desarrollo y https en producción', () => {
    expect(cargar(true)).toMatch(/^http:/);
    expect(cargar(false)).toMatch(/^https:/);
  });

  it('rechaza http en producción', () => {
    expect(() => cargar(false, 'http')).toThrow('https');
  });
});
