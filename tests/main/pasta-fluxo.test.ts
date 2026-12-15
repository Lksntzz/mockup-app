import { mkdir, mkdtemp, readdir, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { ESPERA_CHEGADA_MS, listarPendentes, moverParaAprovar, moverParaEtapa, origemDoCliente, verificarProntidao } from '../../src/main/pasta-fluxo';

let raiz = '';
let aprovar = '';
const arq = (...p: string[]) => writeFile(join(raiz, ...p), 'x');
const pasta = (...p: string[]) => mkdir(join(raiz, ...p), { recursive: true });

beforeEach(async () => {
  const base = await mkdtemp(join(tmpdir(), 'fluxo-'));
  raiz = join(base, '1 AGUARDA ARTE');
  aprovar = join(base, '2 APROVAR');
  await mkdir(raiz);
  await mkdir(aprovar);
});
afterEach(() => rm(join(raiz, '..'), { recursive: true, force: true }));

async function clienteCompleto(nome: string) {
  await pasta(nome, 'MKP');
  await arq(nome, 'MKP', 'capa-01.png');
  await arq(nome, 'capa.cdr');
  await arq(nome, 'capa.pdf');
}

describe('listarPendentes', () => {
  test('lista só pastas de cliente sem MKP pronto, com as artes encontradas', async () => {
    await pasta('FULANO');
    await arq('FULANO', 'arte.JPG');
    await arq('FULANO', 'outra.png');
    await arq('FULANO', 'capa.cdr');
    await clienteCompleto('PRONTO');
    await arq('solto.txt'); // arquivo solto na raiz não é cliente
    const r = await listarPendentes(raiz, Date.now() + 60_000, 0);
    expect(r.map((c) => c.nome)).toEqual(['FULANO']);
    expect(r[0]?.artes.map((a) => a.split(/[\\/]/).pop()).sort()).toEqual(['arte.JPG', 'outra.png']);
  });
  test('MKP vazio ou sem imagens não conta como feito', async () => {
    await pasta('X', 'MKP');
    await arq('X', 'arte.png');
    expect((await listarPendentes(raiz, Date.now() + 60_000, 0)).map((c) => c.nome)).toEqual(['X']);
  });
  test('pasta mexida há pouco tempo fica marcada como "chegando" (ainda pode estar subindo)', async () => {
    await pasta('NOVO');
    await arq('NOVO', 'arte.png');
    const agora = Date.now();
    const [c] = await listarPendentes(raiz, agora, 30_000);
    expect(c?.chegando).toBe(true);
    const velho = new Date(agora - 120_000);
    await utimes(join(raiz, 'NOVO', 'arte.png'), velho, velho);
    await utimes(join(raiz, 'NOVO'), velho, velho);
    expect((await listarPendentes(raiz, agora, 30_000))[0]?.chegando).toBe(false);
  });
  test('a espera padrão é de 30 segundos: aos 15 s ainda está "chegando", aos 45 s não', async () => {
    expect(ESPERA_CHEGADA_MS).toBe(30_000);
    await pasta('NOVO');
    await arq('NOVO', 'arte.png');
    const agora = Date.now();
    expect((await listarPendentes(raiz, agora + 15_000))[0]?.chegando).toBe(true);
    expect((await listarPendentes(raiz, agora + 45_000))[0]?.chegando).toBe(false);
  });
  test('raiz que não existe devolve erro claro', async () => {
    await expect(listarPendentes(join(raiz, 'nao-existe'), Date.now(), 0)).rejects.toThrow(/pasta/i);
  });
});

describe('verificarProntidao', () => {
  test('pronta quando tem MKP com imagem, um .cdr e um .pdf (qualquer nome)', async () => {
    await clienteCompleto('A');
    expect(await verificarProntidao(join(raiz, 'A'))).toEqual({ pronta: true, faltando: [] });
  });
  test('diz exatamente o que falta', async () => {
    await pasta('B', 'MKP');
    await arq('B', 'x.png');
    const r = await verificarProntidao(join(raiz, 'B'));
    expect(r.pronta).toBe(false);
    expect(r.faltando).toEqual(['imagens do MKP', 'arquivo .cdr', 'arquivo .pdf']);
  });
});

describe('moverParaAprovar', () => {
  test('move a pasta inteira para a Pasta 2', async () => {
    await clienteCompleto('A');
    const r = await moverParaAprovar(join(raiz, 'A'), aprovar);
    expect(r).toEqual({ ok: true, destino: join(aprovar, 'A') });
    expect(await readdir(raiz)).toEqual([]);
    expect((await readdir(join(aprovar, 'A'))).sort()).toEqual(['MKP', 'capa.cdr', 'capa.pdf']);
  });
  test('não move se faltar algo, e diz o que falta', async () => {
    await pasta('B', 'MKP');
    const r = await moverParaAprovar(join(raiz, 'B'), aprovar);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/faltam|falta/i);
    expect(await readdir(raiz)).toEqual(['B']);
  });
  test('nunca sobrescreve: se já existe pasta com o mesmo nome na Pasta 2, para e avisa', async () => {
    await clienteCompleto('A');
    await mkdir(join(aprovar, 'A'));
    await writeFile(join(aprovar, 'A', 'antigo.txt'), 'x');
    const r = await moverParaAprovar(join(raiz, 'A'), aprovar);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/já existe/i);
    expect(await readdir(join(aprovar, 'A'))).toEqual(['antigo.txt']);
    expect(await readdir(raiz)).toEqual(['A']);
  });
  test('destino que não existe devolve erro claro e não cria pasta', async () => {
    await clienteCompleto('A');
    const r = await moverParaAprovar(join(raiz, 'A'), join(raiz, '..', 'nao-existe'));
    expect(r.ok).toBe(false);
    expect(await readdir(raiz)).toEqual(['A']);
  });
});

describe('moverParaAprovar com grupo', () => {
  test('cria a pasta do grupo na Pasta 2 se não existir e move para dentro dela', async () => {
    await clienteCompleto(join('SHOPEE', 'LOJA'));
    const r = await moverParaAprovar(join(raiz, 'SHOPEE', 'LOJA'), aprovar, 'SHOPEE');
    expect(r).toEqual({ ok: true, destino: join(aprovar, 'SHOPEE', 'LOJA') });
    expect(await readdir(join(aprovar, 'SHOPEE', 'LOJA'))).toContain('capa.cdr');
    expect(await readdir(join(raiz, 'SHOPEE'))).toEqual([]);
  });
  test('usa a pasta do grupo que já existe e não sobrescreve cliente igual', async () => {
    await clienteCompleto(join('SHOPEE', 'LOJA'));
    await mkdir(join(aprovar, 'SHOPEE', 'LOJA'), { recursive: true });
    const r = await moverParaAprovar(join(raiz, 'SHOPEE', 'LOJA'), aprovar, 'SHOPEE');
    expect(r.ok).toBe(false);
    expect(await readdir(join(raiz, 'SHOPEE'))).toEqual(['LOJA']);
  });
});

describe('moverParaEtapa (2 → 3 e 3 → 4: sem conferir MKP)', () => {
  test('move qualquer pasta de cliente para a pasta de destino, mesmo sem MKP', async () => {
    await pasta('A');
    const destino = aprovar;
    const r = await moverParaEtapa(join(raiz, 'A'), destino, undefined, 'Pasta 3');
    expect(r).toEqual({ ok: true, destino: join(destino, 'A') });
    expect(await readdir(raiz)).toEqual([]);
  });
  test('mantém a pasta do grupo (SHOPEE), cria se faltar e nunca sobrescreve', async () => {
    await pasta(join('SHOPEE', 'LOJA'));
    const destino = aprovar;
    const r = await moverParaEtapa(join(raiz, 'SHOPEE', 'LOJA'), destino, 'SHOPEE', 'Pasta 3');
    expect(r).toEqual({ ok: true, destino: join(destino, 'SHOPEE', 'LOJA') });
    await pasta(join('SHOPEE', 'LOJA'));
    const de_novo = await moverParaEtapa(join(raiz, 'SHOPEE', 'LOJA'), destino, 'SHOPEE', 'Pasta 3');
    expect(de_novo.ok).toBe(false);
    expect(await readdir(join(raiz, 'SHOPEE'))).toEqual(['LOJA']);
  });
  test('destino que não existe: erro com o nome da pasta e nada é criado', async () => {
    await pasta('A');
    const r = await moverParaEtapa(join(raiz, 'A'), join(raiz, '..', 'nao-existe-3'), undefined, 'Pasta 3');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toContain('Pasta 3');
    expect(await readdir(raiz)).toEqual(['A']);
  });
});

describe('origemDoCliente', () => {
  test('aceita pasta direto na Pasta 1 e pasta dentro da SHOPEE; recusa o resto', () => {
    expect(origemDoCliente('/x/1', '/x/1/A')).toEqual({ grupo: undefined });
    expect(origemDoCliente('/x/1', '/x/1/SHOPEE/A')).toEqual({ grupo: 'SHOPEE' });
    expect(origemDoCliente('/x/1', '/x/1/shopee/A')).toEqual({ grupo: 'shopee' });
    expect(origemDoCliente('/x/1', '/x/1/OUTRO/A')).toBeNull();
    expect(origemDoCliente('/x/1', '/x/1/SHOPEE')).toBeNull();
    expect(origemDoCliente('/x/1', '/x/2/A')).toBeNull();
    expect(origemDoCliente('/x/1', '/x/1/SHOPEE/A/B')).toBeNull();
  });
});
