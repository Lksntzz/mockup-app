import { lstat, open, readdir, realpath } from 'node:fs/promises';
import { basename, isAbsolute, join, relative, sep } from 'node:path';
import { origemDoCliente } from './pasta-fluxo';

export interface ArquivosDaPreviaCliente {
  mockups: string[];
  pdfs: string[];
  cdrs: string[];
}

const MAXIMO_BYTES = 32 * 1024 * 1024;
const ehMockup = (nome: string) => /\.(?:png|jpe?g)$/i.test(nome) && !/\.parcial\.png$/i.test(nome);
const ordem = (a: string, b: string) => a.localeCompare(b, 'pt-BR', { numeric: true });

/** Só aceita pastas de clientes nas etapas ativas e não segue links para fora delas. */
async function pastaAutorizada(raizes: readonly (string | undefined)[], cliente: string): Promise<string> {
  if (!isAbsolute(cliente)) throw new Error('Pasta de cliente inválida.');
  for (const raiz of raizes) {
    if (!raiz || !origemDoCliente(raiz, cliente)) continue;
    const raizReal = await realpath(raiz);
    const clienteReal = await realpath(cliente);
    const rel = relative(raizReal, clienteReal);
    if (!rel || rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)
      || !origemDoCliente(raizReal, clienteReal) || !(await lstat(cliente)).isDirectory()) break;
    return clienteReal;
  }
  throw new Error('Essa pasta não está entre os clientes das Pastas 1, 2 e 3.');
}

async function pastaDosMockups(cliente: string, itens: Awaited<ReturnType<typeof itensDaPasta>>) {
  const mkp = itens.find(i => i.isDirectory() && /^mkp$/i.test(i.name));
  if (!mkp) return;
  const pasta = join(cliente, mkp.name);
  // Não seguir junções ou links do MKP para outra pasta.
  if (relative(cliente, await realpath(pasta)) !== mkp.name) return;
  return pasta;
}
const itensDaPasta = (p: string) => readdir(p, { withFileTypes: true });

export async function listarPreviaCliente(
  raizes: readonly (string | undefined)[], caminho: string,
): Promise<ArquivosDaPreviaCliente> {
  const cliente = await pastaAutorizada(raizes, caminho);
  const itens = await itensDaPasta(cliente);
  const arquivos = itens.filter(i => i.isFile()).map(i => i.name).sort(ordem);
  const pasta = await pastaDosMockups(cliente, itens);
  const mockups = pasta ? (await itensDaPasta(pasta))
    .filter(i => i.isFile() && ehMockup(i.name)).map(i => i.name).sort(ordem) : [];
  return { mockups, pdfs: arquivos.filter(n => /\.pdf$/i.test(n)), cdrs: arquivos.filter(n => /\.cdr$/i.test(n)) };
}

export async function lerImagemDaPrevia(
  raizes: readonly (string | undefined)[], caminho: string, nome: string,
): Promise<Buffer> {
  if (nome !== basename(nome) || /[\\/:]/.test(nome) || !ehMockup(nome)) {
    throw new Error('Nome de mockup inválido.');
  }
  const cliente = await pastaAutorizada(raizes, caminho);
  const pasta = await pastaDosMockups(cliente, await itensDaPasta(cliente));
  if (!pasta) throw new Error('Pasta MKP não encontrada.');
  const arquivo = join(pasta, nome);
  if (!(await lstat(arquivo)).isFile() || relative(pasta, await realpath(arquivo)) !== nome) {
    throw new Error('Mockup não encontrado na pasta MKP.');
  }
  const handle = await open(arquivo, 'r');
  try {
    const { size } = await handle.stat();
    if (size === 0 || size > MAXIMO_BYTES) throw new Error('O arquivo está vazio ou é grande demais para a prévia.');
    const bytes = Buffer.alloc(size);
    let lidos = 0;
    while (lidos < size) {
      const r = await handle.read(bytes, lidos, size - lidos, lidos);
      if (!r.bytesRead) break;
      lidos += r.bytesRead;
    }
    if (lidos !== size) throw new Error('O arquivo foi alterado. Tente abrir de novo.');
    return bytes;
  } finally {
    await handle.close();
  }
}
