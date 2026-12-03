import { useEffect, useState } from "react";
import { MobileLayout } from "@/components/MobileLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api";
import { veterinarioService } from "@/services/veterinarioService";
import { Save, KeyRound } from "lucide-react";
import { toast } from "sonner";

export default function MeuPerfil() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [registro, setRegistro] = useState("");
  const [perfil, setPerfil] = useState({ nome: "", telefone: "", email: "", baseCidade: "" });
  const [senhas, setSenhas] = useState({ senhaAtual: "", novaSenha: "", confirmar: "" });

  useEffect(() => {
    veterinarioService
      .buscarPerfil()
      .then((dados) => {
        setRegistro(dados.registroProfissional ?? "");
        setPerfil({
          nome: dados.nome ?? "",
          telefone: dados.telefone ?? "",
          email: dados.email ?? "",
          baseCidade: dados.baseCidade ?? "",
        });
      })
      .catch((error) => toast.error(getApiErrorMessage(error)))
      .finally(() => setIsLoading(false));
  }, []);

  const salvarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const atualizado = await veterinarioService.atualizarPerfil(perfil);

      try {
        const atual = JSON.parse(localStorage.getItem("vita_user") ?? "{}");
        localStorage.setItem("vita_user", JSON.stringify({ ...atual, nome: atualizado.nome }));
      } catch {
        // dado local opcional
      }

      toast.success("Perfil atualizado.");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const alterarSenha = async (e: React.FormEvent) => {
    e.preventDefault();

    if (senhas.novaSenha.length < 6) {
      toast.error("A nova senha deve ter no mínimo 6 caracteres.");
      return;
    }

    if (senhas.novaSenha !== senhas.confirmar) {
      toast.error("A confirmação não confere com a nova senha.");
      return;
    }

    setIsChangingPassword(true);

    try {
      await veterinarioService.alterarSenha({ senhaAtual: senhas.senhaAtual, novaSenha: senhas.novaSenha });
      setSenhas({ senhaAtual: "", novaSenha: "", confirmar: "" });
      toast.success("Senha alterada com sucesso.");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <MobileLayout title="Meu perfil" showBack>
        <div className="p-4 space-y-4">
          <div className="h-64 rounded-xl border border-border bg-muted animate-pulse" />
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout title="Meu perfil" showBack>
      <div className="p-4 space-y-8 pb-24">
        <form onSubmit={salvarPerfil} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome completo *</Label>
            <Input id="nome" value={perfil.nome} onChange={(e) => setPerfil({ ...perfil, nome: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="registro">Registro profissional (CRMV)</Label>
            <Input id="registro" value={registro} readOnly className="bg-muted" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="telefone">Telefone</Label>
            <Input id="telefone" value={perfil.telefone} onChange={(e) => setPerfil({ ...perfil, telefone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-mail (usado para login)</Label>
            <Input id="email" type="email" value={perfil.email} readOnly className="bg-muted" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cidade">Cidade base</Label>
            <Input id="cidade" value={perfil.baseCidade} onChange={(e) => setPerfil({ ...perfil, baseCidade: e.target.value })} />
          </div>
          <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isSaving}>
            <Save className="mr-2 h-5 w-5" />
            {isSaving ? "Salvando..." : "Salvar alterações"}
          </Button>
        </form>

        <form onSubmit={alterarSenha} className="space-y-4 border-t border-border pt-6">
          <h2 className="text-sm font-semibold text-foreground">Alterar senha</h2>
          <div className="space-y-2">
            <Label htmlFor="senhaAtual">Senha atual *</Label>
            <Input id="senhaAtual" type="password" value={senhas.senhaAtual} onChange={(e) => setSenhas({ ...senhas, senhaAtual: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="novaSenha">Nova senha * (mínimo 6 caracteres)</Label>
            <Input id="novaSenha" type="password" value={senhas.novaSenha} onChange={(e) => setSenhas({ ...senhas, novaSenha: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmarSenha">Confirmar nova senha *</Label>
            <Input id="confirmarSenha" type="password" value={senhas.confirmar} onChange={(e) => setSenhas({ ...senhas, confirmar: e.target.value })} required />
          </div>
          <Button type="submit" variant="outline" className="w-full h-12 text-base font-semibold" disabled={isChangingPassword}>
            <KeyRound className="mr-2 h-5 w-5" />
            {isChangingPassword ? "Alterando..." : "Alterar senha"}
          </Button>
        </form>
      </div>
    </MobileLayout>
  );
}
