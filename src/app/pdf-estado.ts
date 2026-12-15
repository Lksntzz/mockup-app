/** Passou disso sem o Corel terminar: o app avisa que ele pode ter travado (o cronômetro continua). */
export const LIMITE_DEMORA_MS = 120_000;

/** Estado de "Gerar PDF (Corel)" de um cliente. Fica guardado fora da lista para sobreviver ao redesenho dela. */
export type EstadoPdf =
  | { fase: 'gerando'; inicio: number; /** PDFs que já estavam na pasta ao clicar. */ antes: string[]; /** PDF que apareceu depois do clique. */ novo?: string }
  | { fase: 'pronto'; nome: string; /** Quando a mensagem some sozinha. */ ate: number }
  | { fase: 'erro'; motivo: string };

export function formatarTempo(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** PDFs presentes agora que não estavam antes (pelo nome do arquivo). */
export function pdfsNovos(antes: string[], agora: string[]): string[] {
  const tinha = new Set(antes);
  return agora.filter((a) => /\.pdf$/i.test(a) && !tinha.has(a));
}

export type TomDoEstado = 'andamento' | 'aviso' | 'ok' | 'erro';

export function textoDoEstadoPdf(e: EstadoPdf, agora: number): { texto: string; tom: TomDoEstado } {
  if (e.fase === 'pronto') return { texto: `PDF pronto: ${e.nome}`, tom: 'ok' };
  if (e.fase === 'erro') return { texto: `Não gerou o PDF: ${e.motivo}`, tom: 'erro' };
  const tempo = formatarTempo(agora - e.inicio);
  if (agora - e.inicio > LIMITE_DEMORA_MS) return { texto: `Está demorando (${tempo}). O Corel pode ter travado: confira a janela dele.`, tom: 'aviso' };
  if (e.novo) return { texto: `PDF ${e.novo} apareceu na pasta. Finalizando… ${tempo}`, tom: 'andamento' };
  return { texto: `Gerando PDF no Corel… ${tempo}`, tom: 'andamento' };
}
