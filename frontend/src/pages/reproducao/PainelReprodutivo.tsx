import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MobileLayout } from "@/components/MobileLayout";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getApiErrorMessage } from "@/lib/api";
import { propriedadeService } from "@/services/propriedadeService";
import { painelReprodutivoService, type AnimalStatusReprodutivo } from "@/services/painelReprodutivoService";
import { AlertTriangle } from "lucide-react";

const TODAS = "todas";

function GrupoAnimais({ titulo, animais, onOpen }: { titulo: string; animais: AnimalStatusReprodutivo[]; onOpen: (id: number) => void }) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold text-foreground">
        {titulo} <span className="text-muted-foreground font-normal">({animais.length})</span>
      </h3>
      {animais.length === 0 ? (
        <p className="text-xs text-muted-foreground">Nenhum animal nesta situação.</p>
      ) : (
        <div className="space-y-2">
          {animais.map((animal) => (
            <button
              key={animal.animalId}
              onClick={() => onOpen(animal.animalId)}
              className="w-full flex items-center gap-3 bg-card rounded-xl border border-border p-3 text-left hover:border-primary/30 transition-colors"
            >
              <div className="w-9 h-9 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                {animal.iniciais || animal.nome.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{animal.nome}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {[animal.propriedadeNome, animal.box, animal.descricao].filter(Boolean).join(" • ")}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export default function PainelReprodutivo() {
  const navigate = useNavigate();
  const [propriedadeId, setPropriedadeId] = useState(TODAS);

  const propriedadesQuery = useQuery({
    queryKey: ["propriedades-resumo"],
    queryFn: () => propriedadeService.listarPropriedadesResumo({ page: 0, size: 100, sort: "nome,asc" }),
  });

  const painelQuery = useQuery({
    queryKey: ["painel-reprodutivo", propriedadeId],
    queryFn: () => painelReprodutivoService.buscar(propriedadeId === TODAS ? undefined : { propriedadeId: Number(propriedadeId) }),
  });

  const painel = painelQuery.data;
  const abrirAnimal = (id: number) => navigate(`/animais/${id}`);

  const cards = [
    { label: "Éguas vazias", value: painel?.cards?.eguasVazias ?? 0 },
    { label: "Em acompanhamento", value: painel?.cards?.emAcompanhamento ?? 0 },
    { label: "Prenhez confirmada", value: painel?.cards?.prenhezConfirmada ?? 0 },
  ];

  return (
    <MobileLayout title="Painel reprodutivo" showBack>
      <div className="p-4 space-y-5 pb-24">
        <Select value={propriedadeId} onValueChange={setPropriedadeId}>
          <SelectTrigger><SelectValue placeholder="Propriedade" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={TODAS}>Todas as propriedades</SelectItem>
            {(propriedadesQuery.data ?? []).map((p) => (
              <SelectItem key={p.id} value={String(p.id)}>{p.nome}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {painelQuery.isLoading ? (
          <div className="space-y-3">
            <div className="h-20 rounded-xl border border-border bg-muted animate-pulse" />
            <div className="h-48 rounded-xl border border-border bg-muted animate-pulse" />
          </div>
        ) : painelQuery.isError ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4">
            <p className="text-sm font-semibold text-destructive">Não foi possível carregar o painel</p>
            <p className="mt-1 text-xs text-muted-foreground">{getApiErrorMessage(painelQuery.error)}</p>
            <Button type="button" variant="outline" className="mt-3 w-full" onClick={() => painelQuery.refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : painel && (
          <>
            <div className="grid grid-cols-3 gap-2">
              {cards.map((card) => (
                <div key={card.label} className="bg-card rounded-xl border border-border p-3 text-center">
                  <p className="text-2xl font-bold text-primary">{card.value}</p>
                  <p className="text-[10px] text-muted-foreground leading-tight">{card.label}</p>
                </div>
              ))}
            </div>

            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">Próximas ações e alertas</h3>
              {(painel.proximasAcoesAlertas ?? []).length === 0 ? (
                <p className="text-xs text-muted-foreground">Nenhum alerta no momento.</p>
              ) : (
                (painel.proximasAcoesAlertas ?? []).map((alerta, index) => (
                  <button
                    key={`${alerta.tipo}-${alerta.animalId}-${index}`}
                    onClick={() => alerta.animalId && abrirAnimal(alerta.animalId)}
                    className="w-full flex gap-3 bg-card rounded-xl border border-border p-3 text-left"
                  >
                    <AlertTriangle className="h-5 w-5 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{alerta.titulo}</p>
                      <p className="text-xs text-muted-foreground">
                        {[alerta.animalNome, alerta.descricao].filter(Boolean).join(" • ")}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </section>

            <GrupoAnimais titulo="Vazias aguardando cio" animais={painel.statusReprodutivoAtual?.vaziasAguardandoCio ?? []} onOpen={abrirAnimal} />
            <GrupoAnimais titulo="Em acompanhamento folicular" animais={painel.statusReprodutivoAtual?.emAcompanhamentoFolicular ?? []} onOpen={abrirAnimal} />
            <GrupoAnimais titulo="Aguardando diagnóstico" animais={painel.statusReprodutivoAtual?.aguardandoDiagnostico ?? []} onOpen={abrirAnimal} />
            <GrupoAnimais titulo="Prenhes" animais={painel.statusReprodutivoAtual?.prenhes ?? []} onOpen={abrirAnimal} />
          </>
        )}
      </div>
    </MobileLayout>
  );
}
