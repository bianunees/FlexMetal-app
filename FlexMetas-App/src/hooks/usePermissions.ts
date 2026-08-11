import { useAuth } from '../context/AuthContext';

export function usePermissions() {
  const { user } = useAuth();
  const role = user?.role ?? 'visualizador';

  return {
    // Quem pode ver
    canView:          true,

    // Quem pode criar inspeções
    canCreate:        role === 'admin' || role === 'inspetor',

    // Quem pode aprovar / reprovar / mudar status
    canChangeStatus:  role === 'admin' || role === 'inspetor',

    // Quem pode gerar laudo manualmente
    canGerarLaudo:    role === 'admin' || role === 'inspetor',

    // Quem pode excluir inspeções
    canDelete:        role === 'admin',

    // Quem pode editar dados de uma inspeção
    canEdit:          role === 'admin',

    // Quem pode gerenciar usuários
    canManageUsers:   role === 'admin',

    // Quem pode exportar dados
    canExport:        role === 'admin' || role === 'inspetor',

    // Quem vê o botão "Nova Inspeção" no header
    canSeeNewButton:  role === 'admin' || role === 'inspetor',

    // Role atual
    isAdmin:    role === 'admin',
    isInspetor: role === 'inspetor',
    isViewer:   role === 'visualizador',
    role,
  };
}
