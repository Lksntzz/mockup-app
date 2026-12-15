import type { Pack, Raster, StackLayer } from './types';

/**
 * Cor fiel: depois da arte, o pacote põe camadas fixas (sombra em "multiply" e uma camada de luz em "normal" com 12%).
 * A sombra só escurece por igual os três canais (o tom e a saturação ficam), mas a camada de luz mistura um cinza por cima
 * e tira a saturação: o vermelho de uma arte sai mais pálido. Aqui a arte é corrigida ANTES para que, depois dessas camadas,
 * fique só o efeito da sombra. Cada camada é uma conta linear por canal, então dá para desfazer a mistura da luz exatamente
 * (só não dá nos pretos quase puros, que ficam um pouco levantados).
 */
function camadasPorCima(pack: Pack): StackLayer[] {
  const iArte = pack.stack.findIndex((c) => c.role === 'art');
  if (iArte < 0) return [];
  return pack.stack.slice(iArte + 1).filter((c) => c.role === 'fixed' && c.file && !c.when && c.variant === undefined && (c.blend === 'normal' || c.blend === 'multiply'));
}

/** Corrige `arte` (a arte já deformada para o mockup, tamanho do canvas) no lugar. */
export function compensarCamadasDeLuz(pack: Pack, layers: Map<string, Raster>, arte: Raster): void {
  const camadas = camadasPorCima(pack)
    .map((c) => ({ c, r: layers.get(c.file as string) }))
    .filter((x): x is { c: StackLayer; r: Raster } => x.r !== undefined);
  if (camadas.length === 0 || !camadas.some((x) => x.c.blend === 'normal')) return;
  const { width, height, data } = arte;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (data[i + 3] === 0) continue;
      for (let k = 0; k < 3; k++) {
        // v -> a*v + b: o que as camadas fazem com um canal; so = só a sombra (o que deve ficar)
        let a = 1;
        let b = 0;
        let aSombra = 1;
        for (const { c, r } of camadas) {
          const lx = x - c.offset[0];
          const ly = y - c.offset[1];
          if (lx < 0 || ly < 0 || lx >= r.width || ly >= r.height) continue;
          const j = (ly * r.width + lx) * 4;
          const sa = ((r.data[j + 3] as number) / 255) * c.opacity;
          if (sa <= 0) continue;
          const cor = r.data[j + k] as number;
          if (c.blend === 'multiply') {
            const f = 1 + (cor / 255 - 1) * sa;
            a *= f;
            b *= f;
            aSombra *= f;
          } else {
            a *= 1 - sa;
            b = b * (1 - sa) + cor * sa;
          }
        }
        if (a < 0.2) continue; // quase opaco por cima: a arte nem aparece ali
        const v = data[i + k] as number;
        data[i + k] = Math.round((aSombra * v - b) / a);
      }
    }
  }
}
