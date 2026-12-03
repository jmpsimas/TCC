import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MobileLayout } from "@/components/MobileLayout";
import { EmptyState } from "@/components/EmptyState";
import { PageNav } from "@/components/PageNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/api";
import type { Pessoa } from "@/services/cadastroService";
import type { PageResponse } from "@/lib/api";
import { Plus, type LucideIcon } from "lucide-react";

const PAGE_SIZE = 10;

type ListaPessoasProps = {
  titulo: string;
  tituloVazio: string;
  descricaoVazio: string;
  icon: LucideIcon;
  queryKey: string;
  rotaBase: string;
  buscar: (params: { nome?: string; page: number; size: number; sort: string }) => Promise<PageResponse<Pessoa>>;
};

export function ListaPessoas({ titulo, tituloVazio, descricaoVazio, icon: Icon, queryKey, rotaBase, buscar }: ListaPessoasProps) {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [busca, setBusca] = useState("");

  const query = useQuery({
    queryKey: [queryKey, { page, busca }],
    queryFn: () => buscar({ nome: busca.trim() || undefined, page, size: PAGE_SIZE, sort: "nome,asc" }),
  });

  const pessoas = query.data?.content ?? [];

  return (
    <MobileLayout title={titulo} showBack headerRight={
      <Button size="icon" variant="ghost" onClick={() => navigate(`${rotaBase}/novo`)} aria-label="Novo">
        <Plus className="h-5 w-5" />
      </Button>
    }>
      <div className="p-4 space-y-3">
        <Input
          placeholder="Buscar por nome"
          value={busca}
          onChange={(e) => { setBusca(e.target.value); setPage(0); }}
        />

        {query.isLoading ? (
          [1, 2, 3].map((item) => <div key={item} className="h-20 rounded-xl border border-border bg-muted animate-pulse" />)
        ) : query.isError ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4">
            <p className="text-sm font-semibold text-destructive">Não foi possível carregar a lista</p>
            <p className="mt-1 text-xs text-muted-foreground">{getApiErrorMessage(query.error)}</p>
            <Button type="button" variant="outline" className="mt-3 w-full" onClick={() => query.refetch()}>Tentar novamente</Button>
          </div>
        ) : pessoas.length === 0 ? (
          <EmptyState icon={Icon} title={tituloVazio} description={descricaoVazio} actionLabel="Cadastrar" onAction={() => navigate(`${rotaBase}/novo`)} />
        ) : (
          <>
            {pessoas.map((pessoa) => (
              <button
                key={pessoa.id}
                onClick={() => navigate(`${rotaBase}/${pessoa.id}`)}
                className="w-full flex items-center gap-3 bg-card rounded-xl border border-border p-4 text-left hover:border-primary/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{pessoa.nome}</p>
                  <p className="text-xs text-muted-foreground">{pessoa.tipoDocumento}: {pessoa.nrDocumento}</p>
                  {(pessoa.telefone || pessoa.email) && (
                    <p className="text-xs text-muted-foreground truncate">{[pessoa.telefone, pessoa.email].filter(Boolean).join(" • ")}</p>
                  )}
                </div>
              </button>
            ))}
            <PageNav page={query.data?.number ?? page} totalPages={Math.max(1, query.data?.totalPages ?? 1)} onChange={setPage} />
          </>
        )}
      </div>
    </MobileLayout>
  );
}
