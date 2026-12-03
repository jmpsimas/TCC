import { ListaPessoas } from "@/components/ListaPessoas";
import { cuidadorService } from "@/services/cadastroService";
import { UserCheck } from "lucide-react";

export default function ListaCuidadores() {
  return (
    <ListaPessoas
      titulo="Cuidadores"
      tituloVazio="Nenhum cuidador"
      descricaoVazio="Cadastre o primeiro cuidador"
      icon={UserCheck}
      queryKey="cuidadores"
      rotaBase="/cuidadores"
      buscar={cuidadorService.listar}
    />
  );
}
