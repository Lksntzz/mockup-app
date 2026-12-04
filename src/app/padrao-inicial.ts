import { ajusteEhNulo, ajusteValido, type Ajuste } from '../engine/ajuste';
import { isAvailable } from '../engine/compose';
import type { Choices, Pack } from '../engine/types';
import type { AppState, CapaState } from './state';

export const CHAVE_PADRAO_INICIAL = 'mockup-agenda.padrao-inicial.v1';

export interface PadraoInicial {
  escolhas: Choices;
  frente: Ajuste;
  verso: Ajuste;
}

export function lerPadraoInicial(json: string | null): PadraoInicial | undefined {
  if (!json) return;
  try {
    const p = JSON.parse(json) as Partial<PadraoInicial> | null;
    const c = p?.escolhas;
    if (typeof c?.wireo !== 'string' || typeof c.elastico !== 'string' || typeof c.tassel !== 'string') return;
    return {
      escolhas: { wireo: c.wireo, elastico: c.elastico, tassel: c.tassel },
      frente: ajusteValido(p?.frente),
      verso: ajusteValido(p?.verso),
    };
  } catch { return; }
}

export function capturarPadraoInicial(capa: CapaState): PadraoInicial {
  return {
    escolhas: { ...capa.choices },
    frente: ajusteValido(capa.ajuste),
    verso: ajusteValido(capa.ajusteVerso),
  };
}

export function escolhasIniciais(pack: Pack, padrao?: PadraoInicial): Choices {
  return { ...(padrao && isAvailable(pack, padrao.escolhas) ? padrao.escolhas : pack.defaults) };
}

/** Somente na criação de um trabalho: rascunhos e histórico trazem os próprios ajustes. */
export function aplicarPadraoInicial(estado: AppState, padrao?: PadraoInicial): AppState {
  if (!padrao) return estado;
  const escolhas = escolhasIniciais(estado.pack, padrao);
  return {
    ...estado,
    capas: estado.capas.map(capa => ({
      ...capa,
      choices: { ...escolhas },
      ...(!ajusteEhNulo(padrao.frente) ? { ajuste: { ...padrao.frente } } : {}),
      ...(capa.back && !ajusteEhNulo(padrao.verso) ? { ajusteVerso: { ...padrao.verso } } : {}),
    })),
  };
}
