import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import React from 'react';
import LoginView from '../../views/LoginView';
import { AuthProvider } from '../../context/AuthContext';
import { ThemeProvider } from '../../context/ThemeContext';

vi.mock('../../services/api', () => ({
  authApi:          { login: vi.fn(), me: vi.fn().mockRejectedValue(new Error()) },
  usersApi:         { me: vi.fn() },
  notificationsApi: { list: vi.fn() },
  inspectionsApi:   { list: vi.fn(), stats: vi.fn() },
  default: { interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } } },
}));

import { authApi } from '../../services/api';
const mockLogin = authApi.login as ReturnType<typeof vi.fn>;

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider><AuthProvider>{children}</AuthProvider></ThemeProvider>
);

describe('LoginView', () => {
  beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); });

  it('renderiza o formulário de login', () => {
    render(<Wrapper><LoginView /></Wrapper>);
    expect(screen.getByPlaceholderText('seu@email.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByText('Entrar no Sistema')).toBeInTheDocument();
  });

  it('exibe o título FlexMetal', () => {
    render(<Wrapper><LoginView /></Wrapper>);
    expect(screen.getByText('FlexMetal')).toBeInTheDocument();
  });

  it('exibe features no painel esquerdo', () => {
    render(<Wrapper><LoginView /></Wrapper>);
    expect(screen.getByText(/Controle completo de inspeções/)).toBeInTheDocument();
    expect(screen.getByText(/Geração automática de laudos PDF/)).toBeInTheDocument();
  });

  it('botão Admin preenche email e senha automaticamente', () => {
    render(<Wrapper><LoginView /></Wrapper>);
    fireEvent.click(screen.getByText('Admin'));
    expect((screen.getByPlaceholderText('seu@email.com') as HTMLInputElement).value)
      .toBe('admin@flexmetal.com.br');
  });

  it('botão Inspetor preenche email do inspetor', () => {
    render(<Wrapper><LoginView /></Wrapper>);
    fireEvent.click(screen.getByText('Inspetor'));
    expect((screen.getByPlaceholderText('seu@email.com') as HTMLInputElement).value)
      .toBe('ana@flexmetal.com.br');
  });

  it('campos email e senha são obrigatórios', () => {
    render(<Wrapper><LoginView /></Wrapper>);
    expect((screen.getByPlaceholderText('seu@email.com') as HTMLInputElement).required).toBe(true);
    expect((screen.getByPlaceholderText('••••••••') as HTMLInputElement).required).toBe(true);
  });

  it('exibe mensagem de erro para credenciais inválidas', async () => {
    mockLogin.mockRejectedValueOnce({ response: { data: { error: 'Credenciais inválidas' } } });
    render(<Wrapper><LoginView /></Wrapper>);
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('seu@email.com'), { target: { value: 'x@x.com' } });
      fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'errada' } });
      fireEvent.click(screen.getByText('Entrar no Sistema'));
    });
    await waitFor(() => {
      // O erro é exibido como "⚠️ Credenciais inválidas" — usar getAllByText e pegar o vermelho
      const erros = screen.getAllByText(/Credenciais inválidas/i);
      expect(erros.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('botão de tema está presente', () => {
    render(<Wrapper><LoginView /></Wrapper>);
    expect(document.querySelector('button[title="Alternar tema"]')).toBeInTheDocument();
  });

  it('login bem-sucedido chama authApi.login', async () => {
    mockLogin.mockResolvedValueOnce({
      token: 'tok',
      user: { id: '1', nome: 'Carlos', role: 'admin', cargo: 'QA', email: 'admin@flexmetal.com.br', initials: 'CM', email_notif: 1, sys_notif: 1, auto_laudo: 1 },
    });
    render(<Wrapper><LoginView /></Wrapper>);
    fireEvent.click(screen.getByText('Admin'));
    fireEvent.click(screen.getByText('Entrar no Sistema'));
    await waitFor(() => expect(mockLogin).toHaveBeenCalledWith('admin@flexmetal.com.br', 'admin123'));
  });
});
