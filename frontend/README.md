# 🐴 EquiManejo

**Sistema completo para Gestão Equina e Reprodução.**

O **EquiManejo** é uma aplicação web voltada para a gestão de propriedades, animais, controle reprodutivo avançado e histórico clínico de equinos. Desenvolvido com tecnologias modernas e focado na usabilidade, o sistema visa facilitar o dia a dia de veterinários, haras e criadores.

## 🌟 Principais Funcionalidades

- **Módulo de Propriedades**: Cadastro e gerenciamento de diferentes haras ou fazendas.
- **Gestão de Animais**: Perfil completo de cada animal, cadastro de dados zootécnicos e acompanhamento geral.
- **Módulo de Reprodução Avançada**:
  - Exames reprodutivos.
  - Registro e acompanhamento de Coberturas.
  - Controle de Gestações e Checkups ultrassonográficos frequentes.
  - Acompanhamento de Partos e registro automatizado de Potros.
- **Módulo Clínico (Prontuário)**:
  - Registro de Atendimentos veterinários (queixa, exame físico, diagnóstico e conduta).
  - Prontuário médico detalhado para histórico contínuo do paciente.
  - Controle e prescrição de Medicações.

## 💻 Tech Stack & Arquitetura

Este projeto foi construído utilizando as melhores ferramentas e práticas do ecossistema front-end:

- **Framework & Linguagem**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Estilização & Componentes UI**: [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) (Componentes acessíveis e modulares baseados no Radix UI)
- **Roteamento**: [React Router v6](https://reactrouter.com/)
- **Gerenciamento de Estado & Data Fetching**: [React Query (@tanstack/react-query)](https://tanstack.com/query/latest)
- **Formulários & Validação**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **Animações e Micro-interações**: [Framer Motion](https://www.framer.com/motion/)

## 🚀 Como executar o projeto localmente

### 1. Pré-requisitos
- [Node.js](https://nodejs.org/) instalado (versão 18+ recomendada)
- `npm` (gerenciador de pacotes do Node)

### 2. Inicializando

Na primeira execução, instale as dependências uma vez na pasta do projeto:

```bash
npm install
```

O EquiManejo inclui uma API local. Abra dois terminais na pasta do projeto. No primeiro, inicie o backend:

```bash
npm run backend
```

No segundo terminal, inicie o front-end:

```bash
npm run dev
```

### 3. Acessando a Aplicação
Abra o endereço mostrado pelo Vite (normalmente `http://localhost:8080`). A API local escuta em `http://127.0.0.1:8081` e recebe as chamadas encaminhadas pelo Vite.

### Acesso local

Na primeira inicialização, o backend cria uma conta de desenvolvimento:

- **E-mail:** `admin@equimanejo.local`
- **Senha:** `EquiManejo@2026`

O terminal informa as credenciais e o local do arquivo de dados. Os registros são salvos em `backend/data/equimanejo.json` e mantidos após reiniciar. Essa conta e o armazenamento em arquivo são para desenvolvimento local; antes de publicar o sistema, configure credenciais próprias, banco de dados e backups.

Você pode definir `EQUIMANEJO_ADMIN_EMAIL` e `EQUIMANEJO_ADMIN_PASSWORD` antes da primeira inicialização do backend para personalizar a conta inicial. `API_PORT` altera a porta da API.

O backend implementa login com token e as rotas consumidas pelo front-end para propriedades, animais, reprodução, partos, atendimentos e medicações.

---
*Desenvolvido para oferecer a mais alta performance e melhor experiência na gestão de haras e da clínica veterinária equina.*
