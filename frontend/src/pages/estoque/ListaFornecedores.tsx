import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MobileLayout } from "@/components/MobileLayout";
import { EmptyState } from "@/components/EmptyState";
import { PageNav } from "@/components/PageNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/api";
import { fornecedorService } from "@/services/cadastroService";
import { Plus, Truck } from "lucide-react";

const PAGE_SIZE = 10;

export default function ListaFornecedores() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [busca, setBusca] = useState("");

  const query = useQuery({
    queryKey: ["fornecedores", { page, busca }],
    queryFn: () => fornecedorService.listar({ nome: busca.trim() || undefined, page, size: PAGE_SIZE, sort: "nome,asc" }),
  });

  const fornecedores = query.data?.content ?? [];

  return (
    <MobileLayout title="Fornecedores" showBack headerRight={
      <Button size="icon" variant="ghost" onClick={() => navigate("/fornecedores/novo")} aria-label="Novo fornecedor">
        <Plus className="h-5 w-5" />
      </Button>
    }>
      <div className="p-4 space-y-3">
        <Input placeholder="Buscar por nome" value={busca} onChange={(e) => { setBusca(e.target.value); setPage(0); }} />

        {query.isLoading ? (
          [1, 2, 3].map((item) => <div key={item} className="h-20 rounded-xl border border-border bg-muted animate-pulse" />)
        ) : query.isError ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4">
            <p className="text-sm font-semibold text-destructive">Não foi possível carregar os fornecedores</p>
            <p className="mt-1 text-xs text-muted-foreground">{getApiErrorMessage(query.error)}</p>
            <Button type="button" variant="outline" className="mt-3 w-full" onClick={() => query.refetch()}>Tentar novamente</Button>
          </div>
        ) : fornecedores.length === 0 ? (
          <EmptyState icon={Truck} title="Nenhum fornecedor" description="Cadastre o primeiro fornecedor" actionLabel="Cadastrar" onAction={() => navigate("/fornecedores/novo")} />
        ) : (
          <>
            {fornecedores.map((fornecedor) => (
              <button
                key={fornecedor.id}
                onClick={() => navigate(`/fornecedores/${fornecedor.id}`)}
                className="w-full flex items-center gap-3 bg-card rounded-xl border border-border p-4 text-left hover:border-primary/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Truck className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{fornecedor.nome}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {[fornecedor.contato, fornecedor.telefone, fornecedor.email].filter(Boolean).join(" • ") || "Sem contato informado"}
                  </p>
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
