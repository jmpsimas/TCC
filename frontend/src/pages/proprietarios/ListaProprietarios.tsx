import { ListaPessoas } from "@/components/ListaPessoas";
import { proprietarioService } from "@/services/cadastroService";
import { Users } from "lucide-react";

export default function ListaProprietarios() {
  return (
    <ListaPessoas
      titulo="Proprietários"
      tituloVazio="Nenhum proprietário"
      descricaoVazio="Cadastre o primeiro proprietário"
      icon={Users}
      queryKey="proprietarios"
      rotaBase="/proprietarios"
      buscar={proprietarioService.listar}
    />
  );
}
