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
import { cuidadorService, type PessoaRequest } from "@/services/cadastroService";
import { toast } from "sonner";

function VinculosPropriedades({ cuidadorId }: { cuidadorId: number }) {
  const [propriedadeId, setPropriedadeId] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const vinculosQuery = useQuery({
    queryKey: ["cuidador-propriedades", cuidadorId],
    queryFn: () => cuidadorService.listarPropriedades(cuidadorId),
  });

  const propriedadesQuery = useQuery({
    queryKey: ["propriedades-resumo"],
    queryFn: () => propriedadeService.listarPropriedadesResumo({ page: 0, size: 100, sort: "nome,asc" }),
  });

  const vinculos = vinculosQuery.data ?? [];
  const disponiveis = (propriedadesQuery.data ?? []).filter((p) => !vinculos.some((v) => Number(v.id) === p.id));

  const vincular = async () => {
    if (!propriedadeId) return;
    setIsSaving(true);

    try {
      await cuidadorService.vincular(cuidadorId, Number(propriedadeId));
      setPropriedadeId("");
      await vinculosQuery.refetch();
      toast.success("Propriedade vinculada.");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="space-y-3 border-t border-border pt-6">
      <h2 className="text-sm font-semibold text-foreground">Propriedades vinculadas</h2>

      {vinculos.length === 0 ? (
        <p className="text-xs text-muted-foreground">Nenhuma propriedade vinculada.</p>
      ) : (
        vinculos.map((vinculo) => (
          <div key={vinculo.id} className="bg-card rounded-xl border border-border p-3">
            <p className="text-sm font-medium text-foreground truncate">{vinculo.nome}</p>
            {(vinculo.cidade || vinculo.estado) && (
              <p className="text-xs text-muted-foreground">{[vinculo.cidade, vinculo.estado].filter(Boolean).join(" - ")}</p>
            )}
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
        <Button type="button" variant="outline" className="w-full" disabled={!propriedadeId || isSaving} onClick={vincular}>
          {isSaving ? "Vinculando..." : "Vincular"}
        </Button>
      </div>
    </section>
  );
}

export default function FormCuidador() {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEditing = !!id;
  const [form, setForm] = useState<PessoaRequest>(pessoaVazia);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;

    // A API de cuidadores não tem busca por id: procuramos na listagem.
    cuidadorService
      .listar({ page: 0, size: 200, sort: "nome,asc" })
      .then((pagina) => {
        const cuidador = pagina.content.find((c) => c.id === Number(id));
        if (!cuidador) {
          toast.error("Cuidador não encontrado.");
          return;
        }
        setForm({
          nome: cuidador.nome ?? "",
          tipoDocumento: cuidador.tipoDocumento ?? "CPF",
          nrDocumento: cuidador.nrDocumento ?? "",
          telefone: cuidador.telefone ?? "",
          email: cuidador.email ?? "",
        });
      })
      .catch((error) => toast.error(getApiErrorMessage(error)));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isEditing) {
        await cuidadorService.atualizar(Number(id), form);
        toast.success("Cuidador atualizado.");
      } else {
        const criado = await cuidadorService.criar(form);
        toast.success("Cuidador cadastrado. Agora você pode vincular propriedades.");
        await queryClient.invalidateQueries({ queryKey: ["cuidadores"] });
        navigate(`/cuidadores/${criado.id}`, { replace: true });
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ["cuidadores"] });
      navigate("/cuidadores");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MobileLayout title={isEditing ? "Editar cuidador" : "Novo cuidador"} showBack>
      <div className="p-4 space-y-6 pb-24">
        <form onSubmit={handleSubmit} className="space-y-4">
          <PessoaFields value={form} onChange={setForm} />
          <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : isEditing ? "Salvar" : "Cadastrar"}
          </Button>
        </form>

        {isEditing && <VinculosPropriedades cuidadorId={Number(id)} />}
      </div>
    </MobileLayout>
  );
}
