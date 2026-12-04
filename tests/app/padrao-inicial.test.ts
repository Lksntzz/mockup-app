import { describe, expect, it } from 'vitest';
import { aplicarPadraoInicial, capturarPadraoInicial, escolhasIniciais, lerPadraoInicial } from '../../src/app/padrao-inicial';
import { createState } from '../../src/app/state';
import type { Pack, Raster } from '../../src/engine/types';

const pack = {
  defaults: { wireo: 'preto', elastico: 'preto', tassel: 'branco' },
  options: { wireo: [{ id: 'preto' }, { id: 'rose' }], elastico: [{ id: 'preto' }, { id: 'rosa' }], tassel: [{ id: 'branco' }] },
  unavailable: [{ wireo: 'preto', elastico: 'rosa' }],
} as unknown as Pack;
const img: Raster = { width: 1, height: 1, data: new Uint8ClampedArray(4) };
const frente = { zoom: 1.25, x: 0.07, y: -0.1 };
const verso = { zoom: 0.85, x: -0.05, y: 0 };
const escolhas = { wireo: 'rose', elastico: 'rosa', tassel: 'branco' };

describe('padrão inicial do gerador', () => {
  it('salva apenas as cores e o enquadramento, nunca os pixels', () => {
    const p = capturarPadraoInicial({ art: img, back: img, choices: escolhas, ajuste: frente, ajusteVerso: verso });
    expect(p).toEqual({ escolhas, frente, verso });
    expect(lerPadraoInicial(JSON.stringify(p))).toEqual(p);
    expect(p.escolhas).not.toBe(escolhas);
  });

  it('aplica o padrão às capas novas, com ajuste do verso apenas onde há verso', () => {
    const original = createState(pack, [img, img], [img, null]);
    const novo = aplicarPadraoInicial(original, { escolhas, frente, verso });
    expect(novo.capas.map(c => [c.choices, c.ajuste, c.ajusteVerso])).toEqual([[escolhas, frente, verso], [escolhas, frente, undefined]]);
    expect(original.capas[0]?.choices).toEqual(pack.defaults);
    expect(novo.capas[0]?.choices).not.toBe(novo.capas[1]?.choices);
  });

  it('ignora dados inválidos e limita zoom e deslocamento', () => {
    expect(lerPadraoInicial('{')).toBeUndefined();
    expect(lerPadraoInicial('{"escolhas":{"wireo":3}}')).toBeUndefined();
    const p = lerPadraoInicial(JSON.stringify({ escolhas, frente: { zoom: 99, x: -8, y: 'texto' } }));
    expect(p?.frente).toEqual({ zoom: 2, x: -0.5, y: 0 });
  });

  it('volta às cores do pacote quando a combinação salva deixa de existir', () => {
    expect(escolhasIniciais(pack, { escolhas: { ...escolhas, wireo: 'preto' }, frente, verso })).toEqual(pack.defaults);
  });
});
