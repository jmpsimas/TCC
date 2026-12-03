import { apiRequest, buildQueryString } from "@/lib/api";

export type AnimalStatusReprodutivo = {
  animalId: number;
  nome: string;
  iniciais: string | null;
  propriedadeId: number | null;
  propriedadeNome: string | null;
  box: string | null;
  descricao: string | null;
};

export type AlertaReprodutivo = {
  tipo: string;
  titulo: string;
  animalId: number | null;
  animalNome: string | null;
  descricao: string | null;
  prioridade: string | null;
};

export type PainelReprodutivo = {
  cards: { eguasVazias: number; emAcompanhamento: number; prenhezConfirmada: number };
  statusReprodutivoAtual: {
    vaziasAguardandoCio: AnimalStatusReprodutivo[];
    emAcompanhamentoFolicular: AnimalStatusReprodutivo[];
    aguardandoDiagnostico: AnimalStatusReprodutivo[];
    prenhes: AnimalStatusReprodutivo[];
  };
  proximasAcoesAlertas: AlertaReprodutivo[];
};

export const painelReprodutivoService = {
  buscar(params?: { propriedadeId?: number }) {
    return apiRequest<PainelReprodutivo>(`/api/v1/reproducao/dashboard${buildQueryString(params)}`);
  },
};
