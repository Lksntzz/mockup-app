import { escolhasIniciais, type PadraoInicial } from '../app/padrao-inicial';
import { compose } from '../engine/compose';
import { pacoteDeRascunho } from '../engine/rascunho';
import type { Pack, Raster } from '../engine/types';

const exemplos = new WeakMap<Pack, Raster>();

/** Uma capa neutra, só para mostrar a posição e as cores do modelo sem arte de cliente. */
function capaDeExemplo(pack: Pack): Raster {
  const cache = exemplos.get(pack);
  if (cache) return cache;
  const altura = 400;
  const largura = Math.max(1, Math.round(altura * pack.artSize.width / pack.artSize.height));
  const tela = document.createElement('canvas');
  tela.width = largura;
  tela.height = altura;
  const ctx = tela.getContext('2d')!;
  ctx.fillStyle = '#193858';
  ctx.fillRect(0, 0, largura, altura);
  ctx.strokeStyle = '#587393';
  ctx.lineWidth = 1;
  ctx.strokeRect(largura * .09, altura * .065, largura * .82, altura * .87);
  ctx.strokeRect(largura * .12, altura * .085, largura * .76, altura * .83);
  ctx.fillStyle = '#f9efde';
  ctx.textAlign = 'center';
  ctx.font = '600 33px Georgia, serif';
  ctx.fillText('Agenda', largura / 2, altura * .46, largura * .71);
  ctx.fillStyle = '#c1d0df';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('MODELO', largura / 2, altura * .55, largura * .68);
  const arte = { width: largura, height: altura, data: ctx.getImageData(0, 0, largura, altura).data };
  exemplos.set(pack, arte);
  return arte;
}

export function desenharModelo(
  pacote: { pack: Pack; layers: Map<string, Raster> }, padrao?: PadraoInicial,
): Raster {
  const leve = pacoteDeRascunho(pacote.pack, pacote.layers);
  return compose(leve.pack, leve.layers, capaDeExemplo(pacote.pack), escolhasIniciais(pacote.pack, padrao),
    null, undefined, padrao?.frente);
}
