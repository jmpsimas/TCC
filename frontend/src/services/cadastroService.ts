import { apiRequest, buildQueryString, normalizePageResponse, type PageResponse } from "@/lib/api";

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

async function listarPage<T>(path: string, params: Record<string, unknown>) {
  const response = await apiRequest<T[] | PageResponse<T>>(`${path}${buildQueryString(params)}`);
  return normalizePageResponse(response, Number(params.page ?? 0), Number(params.size ?? 10));
}

export type TipoDocumento = "CPF" | "CNPJ";
export type TipoVinculo = "DONO" | "ARRENDATARIO" | "RESPONSAVEL" | "SOCIO";
export type TipoInsumo = "MEDICAMENTO" | "HORMONIO" | "VACINA" | "VERMIFUGO";
export type UnidadeMedidaInsumo = "FRASCO" | "ML" | "CAIXA" | "UNIDADE" | "DOSE";

export type PessoaRequest = {
  nome: string;
  tipoDocumento: TipoDocumento;
  nrDocumento: string;
  telefone: string;
  email: string;
};

export type Pessoa = {
  id: number;
  nome: string;
  tipoDocumento: TipoDocumento;
  nrDocumento: string;
  telefone: string | null;
  email: string | null;
};

export type PropriedadeVinculada = {
  id: number;
  nome: string;
  cidade?: string | null;
  estado?: string | null;
};

type ListarParams = { nome?: string; page?: number; size?: number; sort?: string };

export const proprietarioService = {
  listar: (params: ListarParams) => listarPage<Pessoa>("/api/v1/proprietarios", params),
  buscar: (id: number) => apiRequest<Pessoa>(`/api/v1/proprietarios/${id}`),
  criar: (dados: PessoaRequest) => apiRequest<Pessoa>("/api/v1/proprietarios", jsonInit("POST", dados)),
  atualizar: (id: number, dados: PessoaRequest) => apiRequest<Pessoa>(`/api/v1/proprietarios/${id}`, jsonInit("PUT", dados)),
  excluir: (id: number) => apiRequest<void>(`/api/v1/proprietarios/${id}`, { method: "DELETE" }),
  listarPropriedades: (id: number) => apiRequest<PropriedadeVinculada[]>(`/api/v1/proprietarios/${id}/propriedades`),
  vincular: (id: number, idPropriedade: number, tipoVinculo: TipoVinculo) =>
    apiRequest<unknown>(`/api/v1/proprietarios/${id}/propriedades`, jsonInit("POST", { idPropriedade, tipoVinculo })),
  removerVinculo: (id: number, idPropriedade: number) =>
    apiRequest<void>(`/api/v1/proprietarios/${id}/propriedades/${idPropriedade}`, { method: "DELETE" }),
};

export const cuidadorService = {
  listar: (params: ListarParams) => listarPage<Pessoa>("/api/v1/cuidadores", params),
  criar: (dados: PessoaRequest) => apiRequest<Pessoa>("/api/v1/cuidadores", jsonInit("POST", dados)),
  atualizar: (id: number, dados: PessoaRequest) => apiRequest<Pessoa>(`/api/v1/cuidadores/${id}`, jsonInit("PUT", dados)),
  listarPropriedades: (id: number) => apiRequest<PropriedadeVinculada[]>(`/api/v1/cuidadores/${id}/propriedades`),
  vincular: (id: number, propriedadeId: number) =>
    apiRequest<unknown>(`/api/v1/cuidadores/${id}/propriedades`, jsonInit("POST", { propriedadeId })),
};

export type Fornecedor = {
  id: number;
  nome: string;
  contato: string | null;
  telefone: string | null;
  email: string | null;
};

export type FornecedorRequest = {
  nome: string;
  contato: string;
  telefone: string;
  email: string;
};

export const fornecedorService = {
  listar: (params: ListarParams) => listarPage<Fornecedor>("/api/v1/fornecedores", params),
  buscar: (id: number) => apiRequest<Fornecedor>(`/api/v1/fornecedores/${id}`),
  criar: (dados: FornecedorRequest) => apiRequest<Fornecedor>("/api/v1/fornecedores", jsonInit("POST", dados)),
  atualizar: (id: number, dados: FornecedorRequest) =>
    apiRequest<Fornecedor>(`/api/v1/fornecedores/${id}`, jsonInit("PUT", dados)),
  excluir: (id: number) => apiRequest<void>(`/api/v1/fornecedores/${id}`, { method: "DELETE" }),
};

export type Insumo = {
  id: number;
  nomeComercial: string;
  tipo: TipoInsumo;
  principioAtivo: string | null;
  unidadeMedida: UnidadeMedidaInsumo;
  estoqueAtual: number | null;
  estoqueMinimo: number | null;
  dataValidade: string | null;
  fornecedorId: number;
  fornecedorNome: string | null;
  observacoes: string | null;
};

export type InsumoRequest = {
  nomeComercial: string;
  tipo: TipoInsumo;
  principioAtivo: string;
  unidadeMedida: UnidadeMedidaInsumo;
  estoqueAtual: number;
  estoqueMinimo: number;
  dataValidade: string | null;
  fornecedorId: number;
  observacoes: string;
};

type ListarInsumosParams = {
  tipo?: TipoInsumo;
  estoqueBaixo?: boolean;
  page?: number;
  size?: number;
  sort?: string;
};

export const insumoService = {
  listar: (params: ListarInsumosParams) => listarPage<Insumo>("/api/v1/insumos", params),
  buscar: (id: number) => apiRequest<Insumo>(`/api/v1/insumos/${id}`),
  criar: (dados: InsumoRequest) => apiRequest<Insumo>("/api/v1/insumos", jsonInit("POST", dados)),
  atualizar: (id: number, dados: InsumoRequest) => apiRequest<Insumo>(`/api/v1/insumos/${id}`, jsonInit("PUT", dados)),
  excluir: (id: number) => apiRequest<void>(`/api/v1/insumos/${id}`, { method: "DELETE" }),
};

export const tipoDocumentoLabels: Record<TipoDocumento, string> = { CPF: "CPF", CNPJ: "CNPJ" };

export const tipoVinculoLabels: Record<TipoVinculo, string> = {
  DONO: "Dono",
  ARRENDATARIO: "Arrendatário",
  RESPONSAVEL: "Responsável",
  SOCIO: "Sócio",
};

export const tipoInsumoLabels: Record<TipoInsumo, string> = {
  MEDICAMENTO: "Medicamento",
  HORMONIO: "Hormônio",
  VACINA: "Vacina",
  VERMIFUGO: "Vermífugo",
};

export const unidadeLabels: Record<UnidadeMedidaInsumo, string> = {
  FRASCO: "Frasco",
  ML: "mL",
  CAIXA: "Caixa",
  UNIDADE: "Unidade",
  DOSE: "Dose",
};
