<div align="center">

# EchoSense

**Sistema inteligente de monitoramento, detecção e alerta de eventos sonoros em tempo real para acessibilidade auditiva.**

<br/>

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)

![Java](https://img.shields.io/badge/Java_21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

<br/>

[Sobre](#sobre-o-projeto) ·
[Funcionalidades](#principais-funcionalidades) ·
[Tecnologias](#arquitetura-e-tecnologias) ·
[Como funciona](#como-funciona) ·
[Executar](#como-executar-o-projeto) ·
[Equipe](#equipe)

</div>

---

## Sobre o Projeto

Pessoas surdas ou com deficiência auditiva enfrentam desafios diários para perceber sinais sonoros importantes no ambiente doméstico, profissional ou urbano, como campainhas, alarmes de incêndio, choro de bebê, batidas na porta, sirenes ou latidos.

O **EchoSense** atua como um assistente sensorial contínuo:

| Etapa | O que acontece |
|---|---|
| **Capta** | Escuta o áudio do microfone do dispositivo |
| **Classifica** | Identifica os sons localmente, em tempo real, com aprendizado de máquina |
| **Filtra** | Considera o ambiente escolhido e a confiança mínima configurada |
| **Alerta** | Avisa na hora com alertas visuais, vibração e flash (em dispositivos móveis compatíveis) |
| **Registra** | Guarda o histórico para consulta, filtragem e análise, mesmo sem conexão com a internet |

> A classificação dos sons acontece no próprio navegador, com TensorFlow.js e YAMNet.

---

## Principais Funcionalidades

<table>
<tr>
<td width="50%" valign="top">

**Autenticação e conta**

Cadastro, login com JWT, encerramento de sessão e edição de perfil e senha.

</td>
<td width="50%" valign="top">

**Gerenciamento de ambientes**

Perfis Casa, Trabalho, Rua ou Personalizado, com escolha dos sons prioritários.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Detecção em tempo real**

Captura contínua via Web Audio API e classificação com YAMNet, com as classes sonoras traduzidas para o português.

</td>
<td width="50%" valign="top">

**Alertas visuais e físicos**

Tela de alerta imediato acima do limiar de confiança. No modo mobile, também vibração e flash.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Histórico e análise**

Eventos em ordem cronológica por ambiente, com detalhes, exclusão e filtros por período e categoria (mobile). O desktop conta com painel de análise avançada.

</td>
<td width="50%" valign="top">

**Sincronização offline**

Eventos salvos localmente quando não há conexão e sincronizados de forma automática ou manual quando a rede volta.

</td>
</tr>
</table>

---

## Arquitetura e Tecnologias

### Frontend (`frontend/`)

| Tecnologia | Uso |
|---|---|
| React + TypeScript | Interface reativa e tipada (versões Desktop e Mobile integradas) |
| Tailwind CSS | Estilização responsiva e padronização visual |
| Lucide React | Conjunto padronizado de ícones vetoriais |
| TensorFlow.js + YAMNet | Classificação de eventos sonoros diretamente no cliente |
| Web Audio API / LocalStorage | Captura de microfone e persistência local offline |

### Backend (`backend/`)

| Tecnologia | Uso |
|---|---|
| Java 21 + Spring Boot | API RESTful: autenticação, regras de negócio e persistência |
| Spring Security + JWT | Proteção de rotas e controle de sessão |
| Spring Data JPA / Hibernate | Mapeamento objeto-relacional (`Usuario`, `Ambiente`, `EventoSonoro`, entre outras) |
| PostgreSQL | Armazenamento de usuários, ambientes, configurações e eventos sonoros |

### Infraestrutura e ferramentas

| Ferramenta | Uso |
|---|---|
| Docker e Docker Compose | Conteinerização e orquestração do ambiente |
| Git e GitHub | Controle de versão por branches (`developer`, `feat/*`, `docs/*`) |

---

## Estrutura de Diretórios e Arquivos

<details>
<summary>Expandir árvore do projeto</summary>

<br/>

```text
EchoSense/
├── backend/                        # API REST em Java + Spring Boot
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/               # Controllers, Services, Repositories, Entities, Security e DTOs
│   │   │   └── resources/          # Configurações (application.properties / migrations)
│   │   └── test/                   # Testes automatizados do backend
│   └── pom.xml                     # Dependências e build Maven
│
├── frontend/                       # Aplicação Web/Mobile em React + TypeScript
│   ├── public/                     # Arquivos estáticos e manifesto PWA
│   ├── src/
│   │   ├── components/             # Componentes reutilizáveis
│   │   │   ├── AlertDetails.tsx    # Detalhes de um evento sonoro
│   │   │   ├── BottomNav.tsx       # Barra de navegação inferior (Mobile)
│   │   │   ├── ConfirmModal.tsx    # Modal de confirmação de ações (ex.: logout)
│   │   │   └── Sidebar.tsx         # Menu lateral de navegação (Mobile)
│   │   ├── hooks/                  # Hooks customizados de regra e estado
│   │   │   ├── useAlertasFisicosMobile.ts   # Controle de flash e vibração
│   │   │   ├── useConfiguracaoDeteccao.ts   # Confiança mínima de detecção
│   │   │   ├── useMonitoramentoAudio.js     # Captura de microfone e inferência YAMNet
│   │   │   └── usePersistenciaSons.ts       # Envio ao backend e fila offline
│   │   ├── pages/
│   │   │   ├── desktop/            # Telas otimizadas para Desktop
│   │   │   │   ├── AboutDesktop.tsx
│   │   │   │   ├── AdvancedAnalysisDesktop.tsx
│   │   │   │   ├── AlertDetectedDesktop.tsx
│   │   │   │   ├── AlertDetailsDesktop.tsx
│   │   │   │   ├── AlertHistoryDesktop.tsx
│   │   │   │   ├── AlertScreenDesktop.tsx
│   │   │   │   ├── CustomizeEnvironmentDesktop.tsx
│   │   │   │   ├── HelpSupportDesktop.tsx
│   │   │   │   ├── HomeDesktop.tsx
│   │   │   │   ├── LoginDesktop.tsx
│   │   │   │   ├── OfflineSyncDesktop.tsx
│   │   │   │   ├── OnboardingDesktop.tsx
│   │   │   │   ├── SelectEnvironmentDesktop.tsx
│   │   │   │   ├── SettingsDesktop.tsx
│   │   │   │   ├── SignupDesktop.tsx
│   │   │   │   ├── SoundDetectorDesktop.tsx
│   │   │   │   ├── SplashScreenDesktop.tsx
│   │   │   │   └── UserProfileDesktop.tsx
│   │   │   └── mobile/             # Telas otimizadas para Mobile
│   │   │       ├── AlertHistory.tsx
│   │   │       ├── AlertScreen.tsx
│   │   │       ├── CustomizeEnvironment.tsx
│   │   │       ├── DetectedSounds.tsx
│   │   │       ├── HistoryFilter.tsx
│   │   │       ├── Home.tsx
│   │   │       ├── Login.tsx
│   │   │       ├── MobileSettings.tsx
│   │   │       ├── OfflineSync.tsx
│   │   │       ├── Onboarding1.tsx ... Onboarding4.tsx
│   │   │       ├── SelectEnvironment.tsx
│   │   │       ├── Signup.tsx
│   │   │       ├── SoundDetector.tsx
│   │   │       └── SplashScreen.tsx
│   │   ├── services/               # Comunicação com a API e utilitários
│   │   │   ├── autenticacao.ts     # Login, cadastro, sessão e atualização de usuário
│   │   │   ├── eventosSonoros.ts   # Listagem, criação e exclusão de eventos sonoros
│   │   │   ├── sincronizacao.ts    # Fila e sincronização offline
│   │   │   └── sons.tsx            # Tradução das classes YAMNet e ícones padronizados
│   │   ├── App.tsx                 # Roteamento principal, responsividade e estado global
│   │   └── main.tsx                # Ponto de entrada da aplicação React
│   ├── package.json                # Dependências e scripts do frontend
│   └── tsconfig.json               # Configuração TypeScript
│
├── docs/                           # Documentação (requisitos, diagramas, protótipos)
├── docker-compose.yml              # Orquestração dos containers (Backend, Frontend e PostgreSQL)
└── README.md                       # Documentação geral do repositório
```

</details>

---

## Como Funciona

### Visão geral do fluxo

```mermaid
flowchart LR
    A["Microfone"] --> B["Web Audio API"]
    B --> C["YAMNet<br/>(TensorFlow.js)"]
    C --> D{"Confiança acima do limiar<br/>e som prioritário?"}
    D -- Não --> B
    D -- Sim --> E["Alerta visual<br/>+ vibração / flash"]
    D -- Sim --> F{"Online?"}
    F -- Sim --> G[("API Spring Boot<br/>PostgreSQL")]
    F -- Não --> H["Fila local<br/>(LocalStorage)"]
    H -- "Conexão restabelecida" --> G
```

### Passo a passo

1. **Inicialização e autenticação.** O usuário passa pelo fluxo de boas-vindas (Splash e Onboarding), faz login ou cadastro e recebe um token JWT para autenticar suas requisições.

2. **Configuração do ambiente.** Seleciona o contexto atual (Casa, Trabalho, Rua ou Outro), define quais sons priorizar e o percentual de confiança mínima.

3. **Captação e classificação.** Ao iniciar o monitoramento, o hook `useMonitoramentoAudio` pede permissão de microfone, processa os quadros de áudio e executa o YAMNet para identificar as classes sonoras e suas pontuações.

4. **Persistência e alerta.** Quando um som ultrapassa o limiar configurado, `usePersistenciaSons` registra o evento na API (ou salva localmente se estiver offline) e dispara o alerta visual ou físico correspondente.

5. **Consulta e sincronização.** Todos os eventos ficam disponíveis no histórico, com filtros e detalhes. Qualquer pendência offline é sincronizada ao recuperar a conexão.

---

## Como Executar o Projeto

### Pré-requisitos

- Docker e Docker Compose (execução via containers), **ou**
- Java 21+, Maven, Node.js 18+ e PostgreSQL (execução local)

### Opção 1: Docker Compose (recomendado)

Na raiz do projeto (`EchoSense/`):

```bash
docker compose up -d --build
```

Após subir os serviços:

| Serviço | Endereço |
|---|---|
| Frontend | http://localhost:5173 (ou a porta definida no `docker-compose.yml`) |
| Backend API | http://localhost:8080 |

Para encerrar os containers:

```bash
docker compose down
```

### Opção 2: Execução local (desenvolvimento)

**1. Banco de dados e Backend**

Configure a conexão com o PostgreSQL em `backend/src/main/resources/application.properties` (ou via variáveis de ambiente) e inicie a API:

```bash
cd backend
./mvnw spring-boot:run
```

**2. Frontend**

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse o endereço exibido pelo Vite (geralmente http://localhost:5173).

> **Permissão de microfone:** para a captura de áudio funcionar no navegador, acesse via `localhost` ou em um ambiente com HTTPS habilitado.

---

## Documentação

A especificação de requisitos (RF / RNF), as regras de negócio e os demais artefatos de apoio do projeto estão na pasta [`docs/`](./docs).

### Modelo Entidade-Relacionamento

Modelo do banco de dados, com as entidades Usuário, Ambiente, Configuração de Usuário, Histórico, Evento Sonoro, Tipo de Som e Notificação.

<div align="center">
  <img src="./docs/erdplus.png" alt="Diagrama entidade-relacionamento do EchoSense" width="100%"/>
</div>

---

## Equipe

| Nome | GitHub |
|---|---|
| Natália Nascimento | [@nataliadsnascimento](https://github.com/nataliadsnascimento) |
| Jamili Martins  | [@Jamili-Martins](https://github.com/Jamili-Martins)|
| Ediene Gomes| [@edienegomes](https://github.com/edienegomes)|
| Lucas Albuquerque| [@lucas-allb ](https://github.com/lucas-allb)|