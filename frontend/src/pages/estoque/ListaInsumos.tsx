import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MobileLayout } from "@/components/MobileLayout";
import { EmptyState } from "@/components/EmptyState";
import { PageNav } from "@/components/PageNav";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getApiErrorMessage } from "@/lib/api";
import { insumoService, tipoInsumoLabels, unidadeLabels, type TipoInsumo } from "@/services/cadastroService";
import { Package, Plus, Truck } from "lucide-react";

const PAGE_SIZE = 10;
const TODOS = "todos";

function formatDate(value: string | null) {
  if (!value) return "-";
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

export default function ListaInsumos() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [tipo, setTipo] = useState<string>(TODOS);
  const [somenteBaixo, setSomenteBaixo] = useState(false);

  const query = useQuery({
    queryKey: ["insumos", { page, tipo, somenteBaixo }],
    queryFn: () => insumoService.listar({
      tipo: tipo === TODOS ? undefined : (tipo as TipoInsumo),
      estoqueBaixo: somenteBaixo ? true : undefined,
      page,
      size: PAGE_SIZE,
      sort: "nomeComercial,asc",
    }),
  });

  const insumos = query.data?.content ?? [];

  return (
    <MobileLayout title="Insumos" showBack headerRight={
      <Button size="icon" variant="ghost" onClick={() => navigate("/insumos/novo")} aria-label="Novo insumo">
        <Plus className="h-5 w-5" />
      </Button>
    }>
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Select value={tipo} onValueChange={(v) => { setTipo(v); setPage(0); }}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={TODOS}>Todos os tipos</SelectItem>
              {(Object.keys(tipoInsumoLabels) as TipoInsumo[]).map((t) => (
                <SelectItem key={t} value={t}>{tipoInsumoLabels[t]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="button" variant={somenteBaixo ? "default" : "outline"} onClick={() => { setSomenteBaixo((v) => !v); setPage(0); }}>
            Estoque baixo
          </Button>
        </div>

        <Button type="button" variant="ghost" className="w-full justify-start text-muted-foreground" onClick={() => navigate("/fornecedores")}>
          <Truck className="mr-2 h-4 w-4" />
          Gerenciar fornecedores
        </Button>

        {query.isLoading ? (
          [1, 2, 3].map((item) => <div key={item} className="h-24 rounded-xl border border-border bg-muted animate-pulse" />)
        ) : query.isError ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4">
            <p className="text-sm font-semibold text-destructive">Não foi possível carregar os insumos</p>
            <p className="mt-1 text-xs text-muted-foreground">{getApiErrorMessage(query.error)}</p>
            <Button type="button" variant="outline" className="mt-3 w-full" onClick={() => query.refetch()}>Tentar novamente</Button>
          </div>
        ) : insumos.length === 0 ? (
          <EmptyState icon={Package} title="Nenhum insumo" description="Cadastre o primeiro insumo do estoque" actionLabel="Cadastrar" onAction={() => navigate("/insumos/novo")} />
        ) : (
          <>
            {insumos.map((insumo) => {
              const baixo = (insumo.estoqueMinimo ?? 0) > 0 && (insumo.estoqueAtual ?? 0) <= (insumo.estoqueMinimo ?? 0);

              return (
                <button
                  key={insumo.id}
                  onClick={() => navigate(`/insumos/${insumo.id}`)}
                  className="w-full bg-card rounded-xl border border-border p-4 text-left hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{insumo.nomeComercial}</p>
                      <p className="text-xs text-muted-foreground">
                        {tipoInsumoLabels[insumo.tipo] ?? insumo.tipo}
                        {insumo.principioAtivo ? ` • ${insumo.principioAtivo}` : ""}
                      </p>
                    </div>
                    {baixo && <span className="shrink-0 rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-medium text-destructive">Estoque baixo</span>}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Estoque: {insumo.estoqueAtual ?? 0} {unidadeLabels[insumo.unidadeMedida] ?? insumo.unidadeMedida} (mín. {insumo.estoqueMinimo ?? 0})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Validade: {formatDate(insumo.dataValidade)}{insumo.fornecedorNome ? ` • ${insumo.fornecedorNome}` : ""}
                  </p>
                </button>
              );
            })}
            <PageNav page={query.data?.number ?? page} totalPages={Math.max(1, query.data?.totalPages ?? 1)} onChange={setPage} />
          </>
        )}
      </div>
    </MobileLayout>
  );
}
