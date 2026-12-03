import { useEffect, useState } from "react";
import { getAuthHeaders, resolveApiUrl } from "@/lib/api";

// As fotos ficam em /uploads e a API exige o token para entregá-las.
// Uma tag <img> comum não envia o token, então a imagem é baixada com ele.
const cache = new Map<string, string>();

type AuthImageProps = {
  src: string;
  alt: string;
  className?: string;
  onError?: () => void;
};

export function AuthImage({ src, alt, className, onError }: AuthImageProps) {
  const [url, setUrl] = useState<string | null>(cache.get(src) ?? null);

  useEffect(() => {
    const cached = cache.get(src);
    if (cached) {
      setUrl(cached);
      return;
    }

    let active = true;
    setUrl(null);

    fetch(resolveApiUrl(src), { headers: getAuthHeaders() as Record<string, string> })
      .then((response) => {
        if (!response.ok) throw new Error(`Falha ao carregar imagem (${response.status})`);
        return response.blob();
      })
      .then((blob) => {
        const objectUrl = URL.createObjectURL(blob);
        cache.set(src, objectUrl);
        if (active) setUrl(objectUrl);
      })
      .catch(() => {
        if (active) onError?.();
      });

    return () => {
      active = false;
    };
    // onError muda a cada render; só reagir à troca da imagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  if (!url) return null;

  return <img src={url} alt={alt} className={className} />;
}
