# EQUIMANEJO

Sistema web para gestão equina e reprodução. Este repositório guarda a versão usada no TCC "EquiManejo: sistema para gestão equina e reprodução" (BICT/UFMA, 2026).

## Pastas

- `frontend`: aplicação web em React e TypeScript, feita com Vite. A versão publicada está em https://equimanejo-tcc.netlify.app.
- `api`: API REST em Java 17 com Spring Boot. A versão publicada roda no Render, com banco PostgreSQL no Neon.
- `api/database/vitaequus_mysql.sql`: script que cria o banco MySQL com as 23 tabelas e o cadastro inicial de raças.

## Como rodar no computador

Pré-requisitos: Java 17, Node.js 18 ou superior e MySQL 8 na porta 3307.

1. Crie o banco com o script:
   ```
   mysql -u root -p -P 3307 < api/database/vitaequus_mysql.sql
   ```
2. Defina as variáveis de ambiente da API. Elas ficam fora do código:
   - `DB_PASSWORD`: senha do MySQL;
   - `JWT_SECRET`: segredo usado para assinar os tokens de login.
3. Na pasta `api`, ligue a API com o perfil de desenvolvimento:
   ```
   .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
   ```
   Ela sobe na porta 8081, e a documentação fica em http://localhost:8081/swagger-ui.html.
4. Na pasta `frontend`, instale as dependências e ligue a interface:
   ```
   npm install
   npm run dev
   ```
   A interface abre em http://localhost:8080 e repassa as rotas `/auth` e `/api` para a API.

## Testes da API

Na pasta `api`, rode:
```
.\mvnw.cmd test
```
São 17 testes com JUnit 5. Eles verificam o login com JWT, o bloqueio das rotas protegidas e o isolamento dos dados entre veterinários, e usam um banco H2 em memória, sem precisar do MySQL.
