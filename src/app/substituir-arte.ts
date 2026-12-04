import type { Rascunho } from './rascunhos';

/** A arte única recebe os ajustes da capa que estava na tela. PDFs de várias capas mantêm a ordem. */
export function ajustesDaArteSubstituta(
  atual: Pick<Rascunho, 'escolhas' | 'ajustes' | 'ajustesVerso'> & Partial<Pick<Rascunho, 'selecionada'>>,
  total: number,
  mesmoArquivo: boolean,
) {
  const selecionada = atual.selecionada ?? 0;
  if (mesmoArquivo || total !== 1 || !atual.escolhas[selecionada]) return atual;
  return {
    escolhas: [atual.escolhas[selecionada]!],
    ajustes: [atual.ajustes?.[selecionada] ?? null],
    ajustesVerso: [atual.ajustesVerso?.[selecionada] ?? null],
    selecionada: 0,
  };
}
