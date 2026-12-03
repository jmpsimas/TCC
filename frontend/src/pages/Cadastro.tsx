import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api";
import { veterinarioService } from "@/services/veterinarioService";
import logo from "@/assets/equimanejo-mark.png";

export default function Cadastro() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nome: "",
    registroProfissional: "",
    telefone: "",
    cidadeBase: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (key: keyof typeof form, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.senha.length < 6) {
      setError("A senha deve ter no mínimo 6 caracteres.");
      return;
    }

    if (form.senha !== form.confirmarSenha) {
      setError("As senhas não coincidem.");
      return;
    }

    setLoading(true);

    try {
      const data = await veterinarioService.cadastrar(form);

      if (!data?.token) {
        throw new Error("Token não recebido do servidor.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("vita_token", data.token);
      localStorage.setItem("vita_token_type", data.tipo || "Bearer");
      localStorage.setItem("vita_user", JSON.stringify({
        email: data.email || form.email,
        nome: data.nome || form.nome,
        veterinarioId: data.veterinarioId,
        loggedIn: true,
      }));

      navigate("/home");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell min-h-screen flex flex-col items-center justify-center bg-card px-6 py-8 max-w-md mx-auto">
      <div className="flex flex-col items-center mb-6">
        <img src={logo} alt="" className="w-24 h-24 object-contain mb-2" />
        <h1 className="text-2xl font-bold text-foreground">Criar conta</h1>
        <p className="mt-1 text-sm text-muted-foreground">Cadastro de médico-veterinário</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-3">
        <div className="space-y-1">
          <Label htmlFor="nome">Nome completo *</Label>
          <Input id="nome" value={form.nome} onChange={(e) => set("nome", e.target.value)} required disabled={loading} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="registro">Registro profissional (CRMV)</Label>
          <Input id="registro" value={form.registroProfissional} onChange={(e) => set("registroProfissional", e.target.value)} disabled={loading} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="telefone">Telefone</Label>
          <Input id="telefone" value={form.telefone} onChange={(e) => set("telefone", e.target.value)} disabled={loading} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="cidade">Cidade base</Label>
          <Input id="cidade" value={form.cidadeBase} onChange={(e) => set("cidadeBase", e.target.value)} disabled={loading} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="email">E-mail *</Label>
          <Input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required disabled={loading} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="senha">Senha * (mínimo 6 caracteres)</Label>
          <Input id="senha" type="password" value={form.senha} onChange={(e) => set("senha", e.target.value)} required disabled={loading} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="confirmar">Confirmar senha *</Label>
          <Input id="confirmar" type="password" value={form.confirmarSenha} onChange={(e) => set("confirmarSenha", e.target.value)} required disabled={loading} />
        </div>

        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

        <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={loading}>
          {loading ? "Criando conta..." : "Criar conta"}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Já tem conta?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">Entrar</Link>
        </p>
      </form>
    </div>
  );
}
