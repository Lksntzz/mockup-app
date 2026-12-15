import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { compose } from '../../src/engine/compose';
import type { Raster } from '../../src/engine/types';
import { loadPackNode } from '../support/loadPackNode';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const ESCOLHA = { wireo: 'preto', elastico: 'nenhum', tassel: 'nenhum' } as never;
const lisa = (c: [number, number, number]): Raster => {
  const data = new Uint8ClampedArray(1772 * 2480 * 4);
  for (let i = 0; i < 1772 * 2480; i++) data.set([c[0], c[1], c[2], 255], i * 4);
  return { width: 1772, height: 2480, data };
};
// pontos dentro da capa, longe do wire-o, do elástico e do tassel
const PONTOS: [number, number][] = [[560, 300], [560, 600], [560, 900], [350, 600], [800, 600]];
const COR = (r: Raster, x: number, y: number) => [0, 1, 2].map((k) => r.data[(y * r.width + x) * 4 + k] as number);

describe('cor fiel da arte do cliente', () => {
  const cores: [string, [number, number, number]][] = [['azul', [59, 63, 150]], ['vermelho', [232, 51, 58]], ['cinza', [145, 148, 150]], ['verde', [30, 140, 60]]];
  for (const [nome, entrada] of cores) {
    test(`${nome}: a sombra só escurece por igual os três canais (o tom e a saturação não mudam)`, async () => {
      const { pack, layers } = await loadPackNode(RAIZ + 'pack');
      const out = compose(pack, layers, lisa(entrada), ESCOLHA);
      for (const [x, y] of PONTOS) {
        const c = COR(out, x, y);
        const fatores = c.map((v, k) => v / (entrada[k] as number));
        // mesmo fator nos três canais (tolerância de arredondamento) e nunca mais claro que a arte
        expect(Math.max(...fatores) - Math.min(...fatores), `${nome} em ${x},${y}: ${c}`).toBeLessThan(0.04);
        expect(Math.max(...fatores)).toBeLessThanOrEqual(1.02);
      }
    });
  }
});
