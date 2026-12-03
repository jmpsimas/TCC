import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MobileLayout } from "@/components/MobileLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getApiErrorMessage } from "@/lib/api";
import {
  fornecedorService,
  insumoService,
  tipoInsumoLabels,
  unidadeLabels,
  type TipoInsumo,
  type UnidadeMedidaInsumo,
} from "@/services/cadastroService";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

type FormState = {
  nomeComercial: string;
  tipo: TipoInsumo;
  principioAtivo: string;
  unidadeMedida: UnidadeMedidaInsumo;
  estoqueAtual: string;
  estoqueMinimo: string;
  dataValidade: string;
  fornecedorId: string;
  observacoes: string;
};

const formVazio: FormState = {
  nomeComercial: "",
  tipo: "MEDICAMENTO",
  principioAtivo: "",
  unidadeMedida: "FRASCO",
  estoqueAtual: "0",
  estoqueMinimo: "0",
  dataValidade: "",
  fornecedorId: "",
  observacoes: "",
};

export default function FormInsumo() {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEditing = !!id;
  const [form, setForm] = useState<FormState>(formVazio);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fornecedoresQuery = useQuery({
    queryKey: ["fornecedores-select"],
    queryFn: () => fornecedorService.listar({ page: 0, size: 100, sort: "nome,asc" }),
  });

  const fornecedores = fornecedoresQuery.data?.content ?? [];

  useEffect(() => {
    if (!id) return;

    insumoService
      .buscar(Number(id))
      .then((i) => setForm({
        nomeComercial: i.nomeComercial ?? "",
        tipo: i.tipo,
        principioAtivo: i.principioAtivo ?? "",
        unidadeMedida: i.unidadeMedida,
        estoqueAtual: String(i.estoqueAtual ?? 0),
        estoqueMinimo: String(i.estoqueMinimo ?? 0),
        dataValidade: i.dataValidade ?? "",
        fornecedorId: i.fornecedorId ? String(i.fornecedorId) : "",
        observacoes: i.observacoes ?? "",
      }))
      .catch((error) => toast.error(getApiErrorMessage(error)));
  }, [id]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.fornecedorId) {
      toast.error("Selecione o fornecedor.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        nomeComercial: form.nomeComercial,
        tipo: form.tipo,
        principioAtivo: form.principioAtivo,
        unidadeMedida: form.unidadeMedida,
        estoqueAtual: Number(form.estoqueAtual) || 0,
        estoqueMinimo: Number(form.estoqueMinimo) || 0,
        dataValidade: form.dataValidade || null,
        fornecedorId: Number(form.fornecedorId),
        observacoes: form.observacoes,
      };

      if (isEditing) {
        await insumoService.atualizar(Number(id), payload);
        toast.success("Insumo atualizado.");
      } else {
        await insumoService.criar(payload);
        toast.success("Insumo cadastrado.");
      }

      await queryClient.invalidateQueries({ queryKey: ["insumos"] });
      navigate("/insumos");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const excluir = async () => {
    if (!window.confirm("Excluir este insumo? Esta ação não pode ser desfeita.")) return;

    try {
      await insumoService.excluir(Number(id));
      await queryClient.invalidateQueries({ queryKey: ["insumos"] });
      toast.success("Insumo excluído.");
      navigate("/insumos");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <MobileLayout title={isEditing ? "Editar insumo" : "Novo insumo"} showBack>
      <div className="p-4 space-y-6 pb-24">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome comercial *</Label>
            <Input id="nome" value={form.nomeComercial} maxLength={120} onChange={(e) => set("nomeComercial", e.target.value)} required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Tipo *</Label>
              <Select value={form.tipo} onValueChange={(v) => set("tipo", v as TipoInsumo)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.keys(tipoInsumoLabels) as TipoInsumo[]).map((t) => (
                    <SelectItem key={t} value={t}>{tipoInsumoLabels[t]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Unidade *</Label>
              <Select value={form.unidadeMedida} onValueChange={(v) => set("unidadeMedida", v as UnidadeMedidaInsumo)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.keys(unidadeLabels) as UnidadeMedidaInsumo[]).map((u) => (
                    <SelectItem key={u} value={u}>{unidadeLabels[u]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="principio">Princípio ativo</Label>
            <Input id="principio" value={form.principioAtivo} maxLength={120} onChange={(e) => set("principioAtivo", e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="atual">Estoque atual</Label>
              <Input id="atual" type="number" min={0} value={form.estoqueAtual} onChange={(e) => set("estoqueAtual", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minimo">Estoque mínimo</Label>
              <Input id="minimo" type="number" min={0} value={form.estoqueMinimo} onChange={(e) => set("estoqueMinimo", e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="validade">Validade</Label>
            <Input id="validade" type="date" value={form.dataValidade} onChange={(e) => set("dataValidade", e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Fornecedor *</Label>
            <Select value={form.fornecedorId} onValueChange={(v) => set("fornecedorId", v)}>
              <SelectTrigger><SelectValue placeholder="Selecione o fornecedor" /></SelectTrigger>
              <SelectContent>
                {fornecedores.map((f) => <SelectItem key={f.id} value={String(f.id)}>{f.nome}</SelectItem>)}
              </SelectContent>
            </Select>
            {!fornecedoresQuery.isLoading && fornecedores.length === 0 && (
              <p className="text-xs text-muted-foreground">
                Nenhum fornecedor cadastrado.{" "}
                <button type="button" className="font-medium text-primary hover:underline" onClick={() => navigate("/fornecedores/novo")}>
                  Cadastrar fornecedor
                </button>
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="obs">Observações</Label>
            <Textarea id="obs" value={form.observacoes} maxLength={500} onChange={(e) => set("observacoes", e.target.value)} />
          </div>

          <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : isEditing ? "Salvar" : "Cadastrar"}
          </Button>
        </form>

        {isEditing && (
          <Button type="button" variant="outline" className="w-full text-destructive" onClick={excluir}>
            <Trash2 className="mr-2 h-4 w-4" />
            Excluir insumo
          </Button>
        )}
      </div>
    </MobileLayout>
  );
}
