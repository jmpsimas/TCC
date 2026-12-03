import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PessoaRequest, TipoDocumento } from "@/services/cadastroService";

export const pessoaVazia: PessoaRequest = {
  nome: "",
  tipoDocumento: "CPF",
  nrDocumento: "",
  telefone: "",
  email: "",
};

type PessoaFieldsProps = {
  value: PessoaRequest;
  onChange: (value: PessoaRequest) => void;
};

export function PessoaFields({ value, onChange }: PessoaFieldsProps) {
  const set = <K extends keyof PessoaRequest>(key: K, newValue: PessoaRequest[K]) =>
    onChange({ ...value, [key]: newValue });

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="nome">Nome *</Label>
        <Input id="nome" value={value.nome} maxLength={100} onChange={(e) => set("nome", e.target.value)} required />
      </div>
      <div className="grid grid-cols-[110px_1fr] gap-3">
        <div className="space-y-2">
          <Label>Documento *</Label>
          <Select value={value.tipoDocumento} onValueChange={(v) => set("tipoDocumento", v as TipoDocumento)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="CPF">CPF</SelectItem>
              <SelectItem value="CNPJ">CNPJ</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="documento">Número *</Label>
          <Input id="documento" value={value.nrDocumento} maxLength={20} onChange={(e) => set("nrDocumento", e.target.value)} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="telefone">Telefone</Label>
        <Input id="telefone" value={value.telefone} maxLength={20} onChange={(e) => set("telefone", e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" type="email" value={value.email} maxLength={100} onChange={(e) => set("email", e.target.value)} />
      </div>
    </>
  );
}
