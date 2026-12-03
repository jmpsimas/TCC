import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MobileLayout } from "@/components/MobileLayout";
import { PessoaFields, pessoaVazia } from "@/components/PessoaFields";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getApiErrorMessage } from "@/lib/api";
import { propriedadeService } from "@/services/propriedadeService";
import {
  proprietarioService,
  tipoVinculoLabels,
  type PessoaRequest,
  type TipoVinculo,
} from "@/services/cadastroService";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

function VinculosPropriedades({ proprietarioId }: { proprietarioId: number }) {
  const queryClient = useQueryClient();
  const [propriedadeId, setPropriedadeId] = useState("");
  const [tipoVinculo, setTipoVinculo] = useState<TipoVinculo>("DONO");
  const [isSaving, setIsSaving] = useState(false);

  const vinculosQuery = useQuery({
    queryKey: ["proprietario-propriedades", proprietarioId],
    queryFn: () => proprietarioService.listarPropriedades(proprietarioId),
  });

  const propriedadesQuery = useQuery({
    queryKey: ["propriedades-resumo"],
    queryFn: () => propriedadeService.listarPropriedadesResumo({ page: 0, size: 100, sort: "nome,asc" }),
  });

  const vinculos = vinculosQuery.data ?? [];
  const disponiveis = (propriedadesQuery.data ?? []).filter((p) => !vinculos.some((v) => v.id === p.id));

  const vincular = async () => {
    if (!propriedadeId) return;
    setIsSaving(true);

    try {
      await proprietarioService.vincular(proprietarioId, Number(propriedadeId), tipoVinculo);
      setPropriedadeId("");
      await vinculosQuery.refetch();
      toast.success("Propriedade vinculada.");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const remover = async (idPropriedade: number) => {
    if (!window.confirm("Remover o vínculo com esta propriedade?")) return;

    try {
      await proprietarioService.removerVinculo(proprietarioId, idPropriedade);
      await queryClient.invalidateQueries({ queryKey: ["proprietario-propriedades", proprietarioId] });
      toast.success("Vínculo removido.");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <section className="space-y-3 border-t border-border pt-6">
      <h2 className="text-sm font-semibold text-foreground">Propriedades vinculadas</h2>

      {vinculos.length === 0 ? (
        <p className="text-xs text-muted-foreground">Nenhuma propriedade vinculada.</p>
      ) : (
        vinculos.map((vinculo) => (
          <div key={vinculo.id} className="flex items-center gap-3 bg-card rounded-xl border border-border p-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{vinculo.nome}</p>
              {(vinculo.cidade || vinculo.estado) && (
                <p className="text-xs text-muted-foreground">{[vinculo.cidade, vinculo.estado].filter(Boolean).join(" - ")}</p>
              )}
            </div>
            <Button type="button" size="icon" variant="ghost" onClick={() => remover(vinculo.id)} aria-label="Remover vínculo">
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))
      )}

      <div className="space-y-2 rounded-xl border border-border p-3">
        <Label>Vincular a uma propriedade</Label>
        <Select value={propriedadeId} onValueChange={setPropriedadeId}>
          <SelectTrigger><SelectValue placeholder="Selecione a propriedade" /></SelectTrigger>
          <SelectContent>
            {disponiveis.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.nome}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={tipoVinculo} onValueChange={(v) => setTipoVinculo(v as TipoVinculo)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {(Object.keys(tipoVinculoLabels) as TipoVinculo[]).map((tipo) => (
              <SelectItem key={tipo} value={tipo}>{tipoVinculoLabels[tipo]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="button" variant="outline" className="w-full" disabled={!propriedadeId || isSaving} onClick={vincular}>
          {isSaving ? "Vinculando..." : "Vincular"}
        </Button>
      </div>
    </section>
  );
}

export default function FormProprietario() {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEditing = !!id;
  const [form, setForm] = useState<PessoaRequest>(pessoaVazia);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;

    proprietarioService
      .buscar(Number(id))
      .then((p) => setForm({
        nome: p.nome ?? "",
        tipoDocumento: p.tipoDocumento ?? "CPF",
        nrDocumento: p.nrDocumento ?? "",
        telefone: p.telefone ?? "",
        email: p.email ?? "",
      }))
      .catch((error) => toast.error(getApiErrorMessage(error)));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isEditing) {
        await proprietarioService.atualizar(Number(id), form);
        toast.success("Proprietário atualizado.");
      } else {
        const criado = await proprietarioService.criar(form);
        toast.success("Proprietário cadastrado. Agora você pode vincular propriedades.");
        await queryClient.invalidateQueries({ queryKey: ["proprietarios"] });
        navigate(`/proprietarios/${criado.id}`, { replace: true });
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ["proprietarios"] });
      navigate("/proprietarios");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const excluir = async () => {
    if (!window.confirm("Excluir este proprietário? Esta ação não pode ser desfeita.")) return;

    try {
      await proprietarioService.excluir(Number(id));
      await queryClient.invalidateQueries({ queryKey: ["proprietarios"] });
      toast.success("Proprietário excluído.");
      navigate("/proprietarios");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <MobileLayout title={isEditing ? "Editar proprietário" : "Novo proprietário"} showBack>
      <div className="p-4 space-y-6 pb-24">
        <form onSubmit={handleSubmit} className="space-y-4">
          <PessoaFields value={form} onChange={setForm} />
          <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : isEditing ? "Salvar" : "Cadastrar"}
          </Button>
        </form>

        {isEditing && <VinculosPropriedades proprietarioId={Number(id)} />}

        {isEditing && (
          <Button type="button" variant="outline" className="w-full text-destructive" onClick={excluir}>
            <Trash2 className="mr-2 h-4 w-4" />
            Excluir proprietário
          </Button>
        )}
      </div>
    </MobileLayout>
  );
}
