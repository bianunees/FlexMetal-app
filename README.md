# FlexMetal — Sistema de Inspeção de Recebimento de Materiais

Sistema web profissional para controle e inspeção de recebimento de materiais industriais, com geração automática de laudos, dashboard analítico e controle de acesso por perfil.

---

## 🚀 Como rodar

### Pré-requisitos
- Node.js v18+
- npm v9+

### 1. Backend (API)

```bash
cd FlexMetas-API
npm install
node src/server.js
```

API disponível em: `http://localhost:3001`

### 2. Frontend

```bash
cd FlexMetas-App
npm install
npm run dev
```

App disponível em: `http://localhost:5173`

---

## 🔑 Credenciais de acesso

| Perfil | Email | Senha |
|--------|-------|-------|
| 👑 Admin | admin@flexmetal.com.br | admin123 |
| 🔍 Inspetor | ana@flexmetal.com.br | insp123 |

---

## 🧪 Testes

```bash
# Backend (60 testes)
cd FlexMetas-API
npm test

# Frontend (80 testes)
cd FlexMetas-App
npm test
```

---

## 📁 Estrutura

```
FlexMetal/
├── FlexMetas-API/     # Backend Node.js + Express
├── FlexMetas-App/     # Frontend React + TypeScript
└── FlexMetas-Docs/    # Documentação e diagramas
```

---

## 🛠 Stack

**Frontend:** React 19, TypeScript, Vite, Recharts, Axios, Sonner, Lucide React

**Backend:** Node.js, Express 5, LowDB, JWT, bcryptjs, PDFKit, Multer

---

## 📋 Funcionalidades

- ✅ Autenticação JWT com controle de sessão
- ✅ Dashboard com gráficos em tempo real
- ✅ CRUD completo de inspeções
- ✅ Geração automática de laudos PDF
- ✅ Upload de documentos por inspeção
- ✅ Histórico de alterações (audit log)
- ✅ Notificações automáticas para admin
- ✅ Exportação CSV
- ✅ Paginação e filtros avançados
- ✅ Controle de permissões RBAC (Admin, Inspetor, Visualizador)
- ✅ Tema claro e escuro
- ✅ Layout responsivo (mobile e desktop)
