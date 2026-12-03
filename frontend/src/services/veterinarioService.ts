import { apiRequest } from "@/lib/api";

export type PerfilVeterinario = {
  id: number;
  nome: string;
  registroProfissional: string | null;
  telefone: string | null;
  email: string;
  baseCidade: string | null;
  role?: string;
};

export type CadastroVeterinario = {
  nome: string;
  registroProfissional: string;
  telefone: string;
  cidadeBase: string;
  email: string;
  senha: string;
  confirmarSenha: string;
};

export type CadastroResponse = {
  token: string;
  tipo?: string;
  veterinarioId?: number;
  nome?: string;
  email?: string;
};

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const veterinarioService = {
  cadastrar(dados: CadastroVeterinario) {
    return apiRequest<CadastroResponse>(
      "/auth/cadastro",
      jsonInit("POST", {
        nome: dados.nome,
        registro_profissional: dados.registroProfissional || null,
        telefone: dados.telefone || null,
        base_cidade: dados.cidadeBase || null,
        email: dados.email,
        senha: dados.senha,
        password: dados.senha,
        confirmar_senha: dados.confirmarSenha,
      })
    );
  },

  buscarPerfil() {
    return apiRequest<PerfilVeterinario>("/api/v1/veterinarios/me");
  },

  atualizarPerfil(dados: { nome: string; telefone: string; email: string; baseCidade: string }) {
    return apiRequest<PerfilVeterinario>("/api/v1/veterinarios/me", jsonInit("PUT", dados));
  },

  alterarSenha(dados: { senhaAtual: string; novaSenha: string }) {
    return apiRequest<void>("/api/v1/veterinarios/me/senha", jsonInit("PATCH", dados));
  },
};
