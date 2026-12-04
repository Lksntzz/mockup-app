import { mkdtemp, mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { lerImagemDaPrevia, listarPreviaCliente } from '../../src/main/previa-cliente';

let temp: string;
let raiz: string;
let cliente: string;
let mkp: string;
beforeEach(async () => {
  temp = await mkdtemp(join(tmpdir(), 'previa-cliente-'));
  raiz = join(temp, 'Aprovar');
  cliente = join(raiz, 'SHOPEE', 'Teste');
  mkp = join(cliente, 'mkp');
  await mkdir(mkp, { recursive: true });
});
afterEach(() => rm(temp, { recursive: true, force: true }));

describe('prévia de arquivos de cliente', () => {
  it('mostra arquivos da pasta MKP e nomes do PDF/CDR, sem parciais nem imagens soltas', async () => {
    await Promise.all([
      writeFile(join(cliente, 'Arte.PDF'), 'pdf'),
      writeFile(join(cliente, 'Arte.CDR'), 'cdr'),
      writeFile(join(cliente, 'arte-solta.png'), 'arte'),
      writeFile(join(mkp, 'capa-10.PNG'), '10'),
      writeFile(join(mkp, 'capa-2.jpg'), '2'),
      writeFile(join(mkp, 'capa-3.parcial.png'), 'parcial'),
      writeFile(join(mkp, 'observacao.txt'), 'texto'),
    ]);
    expect(await listarPreviaCliente([undefined, raiz], cliente)).toEqual({
      mockups: ['capa-2.jpg', 'capa-10.PNG'], pdfs: ['Arte.PDF'], cdrs: ['Arte.CDR'],
    });
    expect((await lerImagemDaPrevia([raiz], cliente, 'capa-10.PNG')).toString()).toBe('10');
    await expect(lerImagemDaPrevia([raiz], cliente, 'capa-3.parcial.png')).rejects.toThrow();
    await expect(lerImagemDaPrevia([raiz], cliente, 'arte-solta.png')).rejects.toThrow();
  });

  it('representa separadamente PDF e CDR ausentes e pasta MKP inexistente', async () => {
    await rm(mkp, { recursive: true });
    await writeFile(join(cliente, 'arte.pdf'), 'pdf');
    expect(await listarPreviaCliente([raiz], cliente)).toEqual({ mockups: [], pdfs: ['arte.pdf'], cdrs: [] });
  });

  it('recusa outra pasta, uma pasta de grupo e nomes com caminho', async () => {
    const fora = join(temp, 'Fora');
    await mkdir(fora);
    await expect(listarPreviaCliente([raiz], fora)).rejects.toThrow();
    await expect(listarPreviaCliente([raiz], join(raiz, 'SHOPEE'))).rejects.toThrow();
    await expect(lerImagemDaPrevia([raiz], cliente, '../outra.png')).rejects.toThrow();
    await expect(lerImagemDaPrevia([raiz], cliente, '..\\outra.png')).rejects.toThrow();
    await expect(lerImagemDaPrevia([raiz], cliente, 'vazio.png')).rejects.toThrow();
  });

  it.skipIf(process.platform === 'win32')('não carrega arquivos e pastas com link simbólico para fora do cliente', async () => {
    const fora = join(temp, 'externo.png');
    await writeFile(fora, 'fora');
    await symlink(fora, join(mkp, 'atalho.png'));
    expect((await listarPreviaCliente([raiz], cliente)).mockups).toEqual([]);
    await expect(lerImagemDaPrevia([raiz], cliente, 'atalho.png')).rejects.toThrow();
    await rm(mkp, { recursive: true });
    await symlink(temp, mkp, 'dir');
    expect((await listarPreviaCliente([raiz], cliente)).mockups).toEqual([]);
    await expect(lerImagemDaPrevia([raiz], cliente, 'externo.png')).rejects.toThrow();
  });
});
