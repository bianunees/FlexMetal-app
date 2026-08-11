# FlexMetal — Arquitetura Geral

## Fluxo de Autenticação

```mermaid
flowchart TD
    U([👤 Usuário]) -->|Acessa a URL| FE[Frontend\nReact + Vite\nlocalhost:5173]
    FE -->|Sem token JWT| LOGIN[🔐 Tela de Login]
    LOGIN -->|POST /api/auth/login\nemail + senha| API[Backend\nNode.js + Express\nlocalhost:3001]
    API -->|bcrypt.compare| DB[(db.json\nLowDB)]
    DB -->|Usuário encontrado| API
    API -->|Token JWT 8h| FE
    FE -->|Salva token\nlocalStorage| FE
    FE -->|Renderiza App| DASH[📊 Dashboard]
```

---

## Arquitetura Geral do Sistema

```mermaid
flowchart LR
    subgraph BROWSER["🌐 Navegador"]
        direction TB
        UI["React App\n(TypeScript)"]
        CTX["Context API\nAuthContext\nThemeContext"]
        HOOKS["Hooks\nusePermissions\nuseAuth"]
        SVC["services/api.ts\nAxios + JWT"]
        UI <--> CTX
        UI <--> HOOKS
        UI --> SVC
    end

    subgraph FRONTEND["💻 Frontend — Vite :5173"]
        direction TB
        V1["📊 Dashboard\nKPIs + Gráficos"]
        V2["📋 Inspeções\nTabela + Filtros"]
        V3["➕ Nova Inspeção\nWizard 4 etapas"]
        V4["📄 Laudos\nDownload PDF"]
        V5["⚙️ Configurações\nPerfil + Senha"]
    end

    subgraph BACKEND["⚙️ Backend — Express :3001"]
        direction TB
        MW["Middleware\nHelmet · CORS · Morgan"]
        AUTH["🔐 /api/auth\nJWT · bcrypt"]
        INS["📋 /api/inspections\nCRUD · Status · PDF · CSV"]
        USR["👥 /api/users\nPerfil · Senha · RBAC"]
        NOTIF["🔔 /api/notifications\nAlertas automáticos"]
        PDF["PDFKit\nGeração de Laudos"]
        UPLOAD["Multer\nUpload de Arquivos"]
        INS --> PDF
        INS --> UPLOAD
    end

    subgraph STORAGE["💾 Armazenamento"]
        DB[("db.json\nLowDB\nUsuários · Inspeções\nAudit Log · Notificações")]
        FILES["📁 /uploads\nArquivos anexados"]
    end

    SVC -->|"HTTP + Bearer Token"| MW
    MW --> AUTH
    MW --> INS
    MW --> USR
    MW --> NOTIF
    AUTH --> DB
    INS --> DB
    USR --> DB
    NOTIF --> DB
    UPLOAD --> FILES

    BROWSER --> FRONTEND
    FRONTEND --> BACKEND
    BACKEND --> STORAGE
```

---

## Fluxo Completo de uma Inspeção

```mermaid
flowchart TD
    START([🚀 Início]) --> LOGIN{Usuário\nautenticado?}
    LOGIN -->|Não| AUTH[Tela de Login\nJWT gerado]
    AUTH --> LOGIN
    LOGIN -->|Sim| ROLE{Verificar\npermissão}

    ROLE -->|Visualizador| VIEW[Apenas visualiza\nsem ações]
    ROLE -->|Inspetor ou Admin| CREATE

    CREATE[➕ Nova Inspeção] --> STEP1[Etapa 1\nDados do Material\nnome · fornecedor · NF · OP]
    STEP1 --> STEP2[Etapa 2\nDocumentos\ncertificado · upload]
    STEP2 --> STEP3[Etapa 3\nInspeção Visual\ndimensões · observações]
    STEP3 --> STEP4[Etapa 4\nRevisão e Confirmação]
    STEP4 -->|POST /api/inspections| API[API cria inspeção\nstatus: aguardando]

    API --> AGUARDANDO[⏳ Aguardando]
    AGUARDANDO --> INSP[Inspeção realizada]
    INSP --> ANDAMENTO[🔄 Em Andamento]
    ANDAMENTO --> DECISAO{Resultado}

    DECISAO -->|Aprovado| APROVADO[✅ Aprovado\nLaudo gerado\nPDF disponível]
    DECISAO -->|Reprovado| REPROVADO[❌ Reprovado\nNotificação → Admin\nLaudo gerado]
    DECISAO -->|Liberado| LIBERADO[🟢 Liberado\nLaudo gerado]

    APROVADO --> AUDIT[📝 Audit Log\nregistra ação]
    REPROVADO --> AUDIT
    LIBERADO --> AUDIT
    AUDIT --> DB[(db.json)]

    REPROVADO -->|Notificação| NOTIF[🔔 Admin notificado\nautomaticamente]
```

---

## Controle de Permissões (RBAC)

```mermaid
flowchart LR
    subgraph ROLES["Perfis de Usuário"]
        ADMIN["👑 Admin\nadmin@flexmetal.com.br"]
        INSP["🔍 Inspetor\nana@flexmetal.com.br"]
        VIEW["👁 Visualizador"]
    end

    subgraph ACOES["Ações Disponíveis"]
        A1["Ver Dashboard"]
        A2["Ver Inspeções"]
        A3["Criar Inspeção"]
        A4["Aprovar / Reprovar"]
        A5["Gerar Laudo / PDF"]
        A6["Upload Documentos"]
        A7["Exportar CSV"]
        A8["Excluir Inspeção"]
        A9["Gerenciar Usuários"]
        A10["Receber Notificações"]
    end

    ADMIN -->|✅| A1
    ADMIN -->|✅| A2
    ADMIN -->|✅| A3
    ADMIN -->|✅| A4
    ADMIN -->|✅| A5
    ADMIN -->|✅| A6
    ADMIN -->|✅| A7
    ADMIN -->|✅| A8
    ADMIN -->|✅| A9
    ADMIN -->|✅| A10

    INSP -->|✅| A1
    INSP -->|✅| A2
    INSP -->|✅| A3
    INSP -->|✅| A4
    INSP -->|✅| A5
    INSP -->|✅| A6
    INSP -->|✅| A7
    INSP -->|❌| A8
    INSP -->|❌| A9
    INSP -->|❌| A10

    VIEW -->|✅| A1
    VIEW -->|✅| A2
    VIEW -->|❌| A3
    VIEW -->|❌| A4
    VIEW -->|❌| A5
    VIEW -->|❌| A6
    VIEW -->|❌| A7
    VIEW -->|❌| A8
    VIEW -->|❌| A9
    VIEW -->|❌| A10
```

---

## Stack Tecnológica

```mermaid
graph TB
    subgraph FE["Frontend :5173"]
        R["⚛️ React 19"]
        TS["📘 TypeScript 5.9"]
        VT["⚡ Vite 8"]
        AX["🔄 Axios"]
        RC["📊 Recharts"]
        LU["🎨 Lucide React"]
        SO["🔔 Sonner"]
    end

    subgraph BE["Backend :3001"]
        NJ["🟢 Node.js 24"]
        EX["🚂 Express 5"]
        JWT["🔐 JWT"]
        BC["🔑 bcryptjs"]
        PD["📄 PDFKit"]
        MU["📁 Multer"]
        HE["🛡️ Helmet"]
    end

    subgraph DB["Dados"]
        LW[("📦 LowDB\ndb.json")]
        UP["📁 /uploads"]
    end

    FE <-->|"REST API\nBearer Token"| BE
    BE <--> DB
```
