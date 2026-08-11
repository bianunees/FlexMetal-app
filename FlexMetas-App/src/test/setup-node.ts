// Setup para testes em ambiente Node (serviços, hooks puros)
import { vi } from 'vitest';
import { server } from './mocks/server';

// Mock localStorage para ambiente Node
const store: Record<string, string> = {};
global.localStorage = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; },
  clear: () => { Object.keys(store).forEach(k => delete store[k]); },
  length: 0,
  key: () => null,
};

// Mock window.location
global.window = { location: { href: '' } } as any;

beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }));
afterEach(() => {
  server.resetHandlers();
  Object.keys(store).forEach(k => delete store[k]);
});
afterAll(() => server.close());

vi.spyOn(console, 'error').mockImplementation(() => {});
