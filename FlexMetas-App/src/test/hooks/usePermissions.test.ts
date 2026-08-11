import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { usePermissions } from '../../hooks/usePermissions';
import * as AuthContext from '../../context/AuthContext';
import type { UserRole } from '../../types';

const mockUseAuth = (role: UserRole | null) => {
  vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
    user: role ? { id: '1', nome: 'T', cargo: 'T', email: 't@t.com', role, initials: 'T', email_notif: 1, sys_notif: 1, auto_laudo: 1 } : null,
    loading: false,
    login: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
  });
};

describe('usePermissions — Admin', () => {
  beforeEach(() => mockUseAuth('admin'));
  it('canCreate = true',        () => expect(renderHook(() => usePermissions()).result.current.canCreate).toBe(true));
  it('canChangeStatus = true',  () => expect(renderHook(() => usePermissions()).result.current.canChangeStatus).toBe(true));
  it('canDelete = true',        () => expect(renderHook(() => usePermissions()).result.current.canDelete).toBe(true));
  it('canManageUsers = true',   () => expect(renderHook(() => usePermissions()).result.current.canManageUsers).toBe(true));
  it('canExport = true',        () => expect(renderHook(() => usePermissions()).result.current.canExport).toBe(true));
  it('canSeeNewButton = true',  () => expect(renderHook(() => usePermissions()).result.current.canSeeNewButton).toBe(true));
  it('canGerarLaudo = true',    () => expect(renderHook(() => usePermissions()).result.current.canGerarLaudo).toBe(true));
  it('isAdmin = true',          () => expect(renderHook(() => usePermissions()).result.current.isAdmin).toBe(true));
  it('isInspetor = false',      () => expect(renderHook(() => usePermissions()).result.current.isInspetor).toBe(false));
  it('isViewer = false',        () => expect(renderHook(() => usePermissions()).result.current.isViewer).toBe(false));
});

describe('usePermissions — Inspetor', () => {
  beforeEach(() => mockUseAuth('inspetor'));
  it('canCreate = true',        () => expect(renderHook(() => usePermissions()).result.current.canCreate).toBe(true));
  it('canChangeStatus = true',  () => expect(renderHook(() => usePermissions()).result.current.canChangeStatus).toBe(true));
  it('canDelete = false',       () => expect(renderHook(() => usePermissions()).result.current.canDelete).toBe(false));
  it('canManageUsers = false',  () => expect(renderHook(() => usePermissions()).result.current.canManageUsers).toBe(false));
  it('canExport = true',        () => expect(renderHook(() => usePermissions()).result.current.canExport).toBe(true));
  it('canSeeNewButton = true',  () => expect(renderHook(() => usePermissions()).result.current.canSeeNewButton).toBe(true));
  it('isInspetor = true',       () => expect(renderHook(() => usePermissions()).result.current.isInspetor).toBe(true));
  it('isAdmin = false',         () => expect(renderHook(() => usePermissions()).result.current.isAdmin).toBe(false));
});

describe('usePermissions — Visualizador', () => {
  beforeEach(() => mockUseAuth('visualizador'));
  it('canCreate = false',       () => expect(renderHook(() => usePermissions()).result.current.canCreate).toBe(false));
  it('canChangeStatus = false', () => expect(renderHook(() => usePermissions()).result.current.canChangeStatus).toBe(false));
  it('canDelete = false',       () => expect(renderHook(() => usePermissions()).result.current.canDelete).toBe(false));
  it('canExport = false',       () => expect(renderHook(() => usePermissions()).result.current.canExport).toBe(false));
  it('canSeeNewButton = false', () => expect(renderHook(() => usePermissions()).result.current.canSeeNewButton).toBe(false));
  it('canView = true',          () => expect(renderHook(() => usePermissions()).result.current.canView).toBe(true));
  it('isViewer = true',         () => expect(renderHook(() => usePermissions()).result.current.isViewer).toBe(true));
});

describe('usePermissions — Sem usuário', () => {
  beforeEach(() => mockUseAuth(null));
  it('canCreate = false',       () => expect(renderHook(() => usePermissions()).result.current.canCreate).toBe(false));
  it('canDelete = false',       () => expect(renderHook(() => usePermissions()).result.current.canDelete).toBe(false));
  it('canChangeStatus = false', () => expect(renderHook(() => usePermissions()).result.current.canChangeStatus).toBe(false));
  it('canExport = false',       () => expect(renderHook(() => usePermissions()).result.current.canExport).toBe(false));
});
