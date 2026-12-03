import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { animalService, type Movimentacao, type TimelineEvento } from "@/services/animalService";
import { propriedadeService, type PropriedadeResumo } from "@/services/propriedadeService";
import { getApiErrorMessage } from "@/lib/api";
import type { Animal, CategoriaAnimal, SexoAnimal, StatusAnimal } from "@/types";
import { AuthImage } from "@/components/AuthImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Camera, Edit, ClipboardList, Stethoscope, Heart, Baby, CheckCircle, MapPin, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

const categoriaLabels: Record<CategoriaAnimal, string> = {
  GARANHAO: "Garanhão",
  EGUA: "Égua",
  POTRO: "Potro",
  RECEPTORA: "Receptora",
  Garanhao: "Garanhão",
  Egua: "Égua",
  Potro: "Potro",
  Receptora: "Receptora",
};

const sexoLabels: Record<SexoAnimal, string> = {
  M: "Macho",
  F: "Fêmea",
};

const statusLabels: Record<StatusAnimal, string> = {
  ATIVO: "Ativo",
  VENDIDO: "Vendido",
  OBITO: "Óbito",
  ativo: "Ativo",
  vendido: "Vendido",
  obito: "Óbito",
};

const eventoInfo: Record<string, { label: string; icon: LucideIcon }> = {
  MOVIMENTACAO: { label: "Movimentação", icon: MapPin },
  ATENDIMENTO_CLINICO: { label: "Atendimento clínico", icon: Stethoscope },
  EXAME_REPRODUTIVO: { label: "Exame reprodutivo", icon: ClipboardList },
  COBERTURA: { label: "Cobertura", icon: Heart },
  GESTACAO: { label: "Diagnóstico de gestação", icon: Heart },
  CHECKUP_GESTACIONAL: { label: "Check-up gestacional", icon: CheckCircle },
  PARTO: { label: "Parto registrado", icon: Baby },
  NASCIMENTO: { label: "Nascimento", icon: Baby },
};

function formatDateTime(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(value);
  if (!match) return value;
  const [, year, month, day, hour, minute] = match;
  return hour ? `${day}/${month}/${year} ${hour}:${minute}` : `${day}/${month}/${year}`;
}

function formatDate(value: string | null) {
  if (!value) return "-";
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

export default function DetalheAnimal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [animal, setAnimal] = useState<Animal | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [eventos, setEventos] = useState<TimelineEvento[]>([]);
  const [isLoadingTimeline, setIsLoadingTimeline] = useState(true);
  const [timelineError, setTimelineError] = useState("");
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [propriedades, setPropriedades] = useState<PropriedadeResumo[]>([]);
  const [mostrarFormMov, setMostrarFormMov] = useState(false);
  const [movForm, setMovForm] = useState({ propriedadeId: "", dataMovimentacao: "", motivo: "" });
  const [isSavingMov, setIsSavingMov] = useState(false);
  const [isUploadingFoto, setIsUploadingFoto] = useState(false);
  const [fotoFalhou, setFotoFalhou] = useState<string | null>(null);
  const fotoInputRef = useRef<HTMLInputElement>(null);

  const carregarTimeline = useCallback(() => {
    if (!id) return Promise.resolve();

    return animalService
      .listarTimeline(Number(id))
      .then((lista) => {
        setEventos(lista);
        setTimelineError("");
      })
      .catch((error) => {
        setTimelineError(getApiErrorMessage(error));
        console.error("Erro ao carregar linha do tempo:", error);
      })
      .finally(() => setIsLoadingTimeline(false));
  }, [id]);

  const carregarMovimentacoes = useCallback(() => {
    if (!id) return Promise.resolve();

    return animalService
      .listarMovimentacoes(Number(id))
      .then(setMovimentacoes)
      .catch((error) => console.error("Erro ao carregar movimentações:", error));
  }, [id]);

  const carregarAnimal = useCallback(() => {
    if (!id) return Promise.resolve();

    return animalService
      .buscarAnimal(Number(id))
      .then(setAnimal)
      .catch((error) => {
        toast.error(getApiErrorMessage(error));
        console.error("Erro ao carregar animal:", error);
      });
  }, [id]);

  useEffect(() => {
    carregarAnimal().finally(() => setIsLoading(false));
    carregarTimeline();
    carregarMovimentacoes();
    propriedadeService
      .listarPropriedadesResumo({ page: 0, size: 100, sort: "nome,asc" })
      .then(setPropriedades)
      .catch((error) => console.error("Erro ao carregar propriedades:", error));
  }, [carregarAnimal, carregarTimeline, carregarMovimentacoes]);

  const enviarFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo || !id) return;

    if (!arquivo.type.startsWith("image/")) {
      toast.error("Escolha um arquivo de imagem.");
      return;
    }

    setIsUploadingFoto(true);

    try {
      await animalService.uploadFoto(Number(id), arquivo);
      await carregarAnimal();
      toast.success("Foto atualizada.");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsUploadingFoto(false);
    }
  };

  const registrarMovimentacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !movForm.propriedadeId) return;

    setIsSavingMov(true);

    try {
      await animalService.registrarMovimentacao(Number(id), {
        propriedadeId: Number(movForm.propriedadeId),
        dataMovimentacao: movForm.dataMovimentacao ? `${movForm.dataMovimentacao}:00` : null,
        motivo: movForm.motivo.trim() || null,
      });
      setMovForm({ propriedadeId: "", dataMovimentacao: "", motivo: "" });
      setMostrarFormMov(false);
      await Promise.all([carregarAnimal(), carregarMovimentacoes(), carregarTimeline()]);
      toast.success("Movimentação registrada.");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSavingMov(false);
    }
  };

  if (isLoading) {
    return (
      <MobileLayout title="Animal" showBack>
        <div className="p-4 space-y-4">
          <div className="h-20 rounded-xl border border-border bg-muted animate-pulse" />
          <div className="h-48 rounded-xl border border-border bg-muted animate-pulse" />
        </div>
      </MobileLayout>
    );
  }

  if (!animal) {
    return (
      <MobileLayout title="Animal" showBack>
        <p className="p-4 text-muted-foreground">Animal não encontrado</p>
      </MobileLayout>
    );
  }

  const info = [
    { label: "Identificação", value: animal.identificacao || "Sem identificação" },
    { label: "Categoria", value: categoriaLabels[animal.categoria] },
    { label: "Sexo", value: sexoLabels[animal.sexo] },
    { label: "Raça", value: animal.nomeRaca || "Sem Raça Definida" },
    { label: "Pelagem", value: animal.pelagem || "-" },
    { label: "Nascimento", value: formatDate(animal.dataNascimento) },
    { label: "Propriedade", value: animal.nomePropriedade },
    { label: "Status", value: statusLabels[animal.status] },
  ];

  return (
    <MobileLayout title={animal.nome} showBack headerRight={
      <Button size="icon" variant="ghost" onClick={() => navigate(`/animais/${id}/editar`)}>
        <Edit className="h-5 w-5" />
      </Button>
    }>
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary overflow-hidden">
              {animal.urlFoto && fotoFalhou !== animal.urlFoto ? (
                <AuthImage
                  src={animal.urlFoto}
                  alt={animal.nome}
                  className="w-full h-full object-cover"
                  onError={() => setFotoFalhou(animal.urlFoto)}
                />
              ) : (
                animal.nome.charAt(0).toUpperCase()
              )}
            </div>
            <button
              type="button"
              onClick={() => fotoInputRef.current?.click()}
              disabled={isUploadingFoto}
              aria-label="Alterar foto do animal"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow border-2 border-background disabled:opacity-60"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            <input ref={fotoInputRef} type="file" accept="image/*" className="hidden" onChange={enviarFoto} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">{animal.nome}</h2>
            <p className="text-sm text-muted-foreground">{categoriaLabels[animal.categoria]} • {animal.nomeRaca || "Sem Raça Definida"}</p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 grid grid-cols-2 gap-3">
          {info.map((item) => (
            <div key={item.label}>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{item.label}</p>
              <p className="text-sm font-medium text-foreground">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Exame", icon: ClipboardList, path: `/reproducao/exame/novo?animalId=${id}` },
            { label: "Cobertura", icon: Heart, path: `/reproducao/cobertura/novo?animalId=${id}` },
            { label: "Atendimento", icon: Stethoscope, path: `/clinico/atendimento/novo?animalId=${id}` },
          ].map((action) => (
            <button key={action.label} onClick={() => navigate(action.path)} className="flex flex-col items-center gap-1 bg-card rounded-xl border border-border p-3 hover:border-primary/30 transition-colors">
              <action.icon className="h-5 w-5 text-primary" />
              <span className="text-[10px] font-medium text-foreground">{action.label}</span>
            </button>
          ))}
        </div>

        <section className="space-y-3" aria-label="Movimentações">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Movimentações</h3>
            <Button type="button" size="sm" variant="outline" onClick={() => setMostrarFormMov((v) => !v)}>
              {mostrarFormMov ? "Cancelar" : "Registrar"}
            </Button>
          </div>

          {mostrarFormMov && (
            <form onSubmit={registrarMovimentacao} className="space-y-3 rounded-xl border border-border bg-card p-3">
              <div className="space-y-2">
                <Label>Propriedade de destino *</Label>
                <Select value={movForm.propriedadeId} onValueChange={(v) => setMovForm({ ...movForm, propriedadeId: v })}>
                  <SelectTrigger><SelectValue placeholder="Selecione a propriedade" /></SelectTrigger>
                  <SelectContent>
                    {propriedades.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.nome}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="mov-data">Data e hora</Label>
                <Input id="mov-data" type="datetime-local" value={movForm.dataMovimentacao} onChange={(e) => setMovForm({ ...movForm, dataMovimentacao: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mov-motivo">Motivo</Label>
                <Input id="mov-motivo" value={movForm.motivo} onChange={(e) => setMovForm({ ...movForm, motivo: e.target.value })} />
              </div>
              <Button type="submit" className="w-full" disabled={!movForm.propriedadeId || isSavingMov}>
                {isSavingMov ? "Salvando..." : "Salvar movimentação"}
              </Button>
            </form>
          )}

          {movimentacoes.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma movimentação registrada.</p>
          ) : (
            <ul className="space-y-2">
              {movimentacoes.map((mov) => (
                <li key={mov.id} className="flex gap-3 bg-card rounded-xl border border-border p-3">
                  <div className="w-9 h-9 shrink-0 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{mov.nomePropriedade ?? "Propriedade"}</p>
                    {mov.motivo && <p className="text-xs text-muted-foreground break-words">{mov.motivo}</p>}
                    <p className="text-[10px] text-muted-foreground mt-1">{formatDateTime(mov.dataMovimentacao)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3" aria-label="Linha do tempo">
          <h3 className="text-sm font-semibold text-foreground">Linha do tempo</h3>

          {isLoadingTimeline && <div className="h-16 rounded-xl border border-border bg-muted animate-pulse" />}

          {!isLoadingTimeline && timelineError && (
            <p className="text-sm text-destructive">{timelineError}</p>
          )}

          {!isLoadingTimeline && !timelineError && eventos.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhum evento registrado para este animal.</p>
          )}

          {!isLoadingTimeline && !timelineError && eventos.length > 0 && (
            <ol className="space-y-2">
              {eventos.map((evento) => {
                const info = eventoInfo[evento.tipo];
                const Icon = info?.icon ?? ClipboardList;

                return (
                  <li key={`${evento.tipo}-${evento.id}`} className="flex gap-3 bg-card rounded-xl border border-border p-3">
                    <div className="w-9 h-9 shrink-0 rounded-full bg-primary/10 flex items-center justify-center">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{info?.label ?? evento.titulo}</p>
                      {evento.descricao && (
                        <p className="text-xs text-muted-foreground break-words">{evento.descricao}</p>
                      )}
                      <p className="text-[10px] text-muted-foreground mt-1">{formatDateTime(evento.dataHora)}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </MobileLayout>
  );
}
