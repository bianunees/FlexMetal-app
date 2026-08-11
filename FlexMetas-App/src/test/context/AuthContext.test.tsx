import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import React from 'react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { ThemeProvider } from '../../context/ThemeContext';

// Mock da api de autenticação
vi.mock('../../services/api', () => ({
  authApi: {
    login: vi.fn(),
    me:    vi.fn(),
  },
  inspectionsApi: { list: vi.fn(), stats: vi.fn() },
  usersApi:       { me: vi.fn() },
  notificationsApi: { list: vi.fn() },
  default: { interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } } },
}));

import { authApi } from '../../services/api';
const mockAuthApi = authApi as any;

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider><AuthProvider>{children}</AuthProvider></ThemeProvider>
);

const AuthConsumer = () => {
  const { user, loading, login, logout } = useAuth();
  if (loading) return <div data-testid="loading">loading</div>;
  return (
    <div>
      <span data-testid="user">{user?.nome ?? 'nenhum'}</span>
      <span data-testid="role">{user?.role ?? ''}</span>
      <button onClick={() => login('admin@flexmetal.com.br', 'admin123').catch(() => {})}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mockAuthApi.me.mockRejectedValue(new Error('not logged in'));
  });

  it('inicia sem usuário quando não há token', async () => {
    render(<Wrapper><AuthConsumer /></Wrapper>);
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    expect(screen.getByTestId('user').textContent).toBe('nenhum');
  });

  it('login bem-sucedido define o usuário', async () => {
    mockAuthApi.login.mockResolvedValueOnce({
      token: 'mock-token',
      user: { id: '1', nome: 'Carlos Mendes', role: 'admin', cargo: 'QA', email: 'admin@flexmetal.com.br', initials: 'CM', email_notif: 1, sys_notif: 1, auto_laudo: 1 },
    });
    render(<Wrapper><AuthConsumer /></Wrapper>);
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    await act(async () => fireEvent.click(screen.getByText('login')));
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Carlos Mendes'));
    expect(screen.getByTestId('role').textContent).toBe('admin');
  });

  it('login salva token no localStorage', async () => {
    mockAuthApi.login.mockResolvedValueOnce({
      token: 'saved-token',
      user: { id: '1', nome: 'Carlos Mendes', role: 'admin', cargo: 'QA', email: 'a@a.com', initials: 'CM', email_notif: 1, sys_notif: 1, auto_laudo: 1 },
    });
    render(<Wrapper><AuthConsumer /></Wrapper>);
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    await act(async () => fireEvent.click(screen.getByText('login')));
    await waitFor(() => expect(localStorage.getItem('fm-token')).toBe('saved-token'));
  });

  it('logout limpa o usuário e o token', async () => {
    mockAuthApi.me.mockResolvedValueOnce({
      id: '1', nome: 'Carlos Mendes', role: 'admin', cargo: 'QA', email: 'a@a.com', initials: 'CM', email_notif: 1, sys_notif: 1, auto_laudo: 1,
    });
    localStorage.setItem('fm-token', 'existing-token');
    render(<Wrapper><AuthConsumer /></Wrapper>);
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Carlos Mendes'));
    await act(async () => fireEvent.click(screen.getByText('logout')));
    expect(screen.getByTestId('user').textContent).toBe('nenhum');
    expect(localStorage.getItem('fm-token')).toBeNull();
  });

  it('recupera sessão do token existente no localStorage', async () => {
    mockAuthApi.me.mockResolvedValueOnce({
      id: '1', nome: 'Ana Rodrigues', role: 'inspetor', cargo: 'Inspetora', email: 'ana@a.com', initials: 'AR', email_notif: 1, sys_notif: 1, auto_laudo: 1,
    });
    localStorage.setItem('fm-token', 'valid-token');
    render(<Wrapper><AuthConsumer /></Wrapper>);
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Ana Rodrigues'));
    expect(screen.getByTestId('role').textContent).toBe('inspetor');
  });

  it('token inválido limpa o localStorage e mostra nenhum', async () => {
    mockAuthApi.me.mockRejectedValueOnce({ response: { status: 401 } });
    localStorage.setItem('fm-token', 'invalid-token');
    render(<Wrapper><AuthConsumer /></Wrapper>);
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    expect(localStorage.getItem('fm-token')).toBeNull();
    expect(screen.getByTestId('user').textContent).toBe('nenhum');
  });
});
