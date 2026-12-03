import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { MobileLayout } from "@/components/MobileLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api";
import { fornecedorService, type FornecedorRequest } from "@/services/cadastroService";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function FormFornecedor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEditing = !!id;
  const [form, setForm] = useState<FornecedorRequest>({ nome: "", contato: "", telefone: "", email: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;

    fornecedorService
      .buscar(Number(id))
      .then((f) => setForm({ nome: f.nome ?? "", contato: f.contato ?? "", telefone: f.telefone ?? "", email: f.email ?? "" }))
      .catch((error) => toast.error(getApiErrorMessage(error)));
  }, [id]);

  const set = (key: keyof FornecedorRequest, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isEditing) {
        await fornecedorService.atualizar(Number(id), form);
        toast.success("Fornecedor atualizado.");
      } else {
        await fornecedorService.criar(form);
        toast.success("Fornecedor cadastrado.");
      }

      await queryClient.invalidateQueries({ queryKey: ["fornecedores"] });
      navigate("/fornecedores");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const excluir = async () => {
    if (!window.confirm("Excluir este fornecedor? Esta ação não pode ser desfeita.")) return;

    try {
      await fornecedorService.excluir(Number(id));
      await queryClient.invalidateQueries({ queryKey: ["fornecedores"] });
      toast.success("Fornecedor excluído.");
      navigate("/fornecedores");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <MobileLayout title={isEditing ? "Editar fornecedor" : "Novo fornecedor"} showBack>
      <div className="p-4 space-y-6 pb-24">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome *</Label>
            <Input id="nome" value={form.nome} maxLength={120} onChange={(e) => set("nome", e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contato">Pessoa de contato</Label>
            <Input id="contato" value={form.contato} maxLength={120} onChange={(e) => set("contato", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="telefone">Telefone</Label>
            <Input id="telefone" value={form.telefone} maxLength={20} onChange={(e) => set("telefone", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" value={form.email} maxLength={120} onChange={(e) => set("email", e.target.value)} />
          </div>
          <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : isEditing ? "Salvar" : "Cadastrar"}
          </Button>
        </form>

        {isEditing && (
          <Button type="button" variant="outline" className="w-full text-destructive" onClick={excluir}>
            <Trash2 className="mr-2 h-4 w-4" />
            Excluir fornecedor
          </Button>
        )}
      </div>
    </MobileLayout>
  );
}
