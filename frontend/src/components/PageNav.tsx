import { Button } from "@/components/ui/button";

type PageNavProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export function PageNav({ page, totalPages, onChange }: PageNavProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 pt-1">
      <Button type="button" variant="outline" disabled={page === 0} onClick={() => onChange(Math.max(0, page - 1))}>
        Anterior
      </Button>
      <span className="text-center text-xs text-muted-foreground">
        Página {page + 1} de {totalPages}
      </span>
      <Button type="button" variant="outline" disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>
        Próxima
      </Button>
    </div>
  );
}
