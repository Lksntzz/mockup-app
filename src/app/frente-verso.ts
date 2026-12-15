/** Uma arte que pode ir para a frente ou o verso do molde: uma imagem, ou uma página de um PDF. */
export interface Fonte {
  caminho: string;
  /** Só em PDF (começa em 1). */
  pagina?: number;
}

const nomeDe = (caminho: string) => caminho.split(/[\\/]/).pop() ?? caminho;
const ehImagem = (c: string) => /\.(png|jpe?g)$/i.test(c);
const ehPdf = (c: string) => /\.pdf$/i.test(c);
// o nome é comparado sem acento e sem maiúscula; "contra" cobre "contra capa" e "contracapa"
const PISTA_DE_VERSO = /(verso|tras|costas|back|contra)/;
const PISTA_DE_FRENTE = /(frente|front|capa|cover)/;
const semAcentoNome = (c: string) => nomeDe(c).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Quantas páginas cada PDF tem (caminho → total). Sem a informação, o app supõe 2 (frente e verso). */
export type PaginasDosPdfs = ReadonlyMap<string, number>;
const paginasDe = (c: string, p?: PaginasDosPdfs): number => Math.max(1, p?.get(c) ?? 2);

/** Tudo que o designer pode escolher: cada imagem, e as páginas 1 e 2 de cada PDF (só as que existem). */
export function fontesDaArte(arquivos: string[], paginas?: PaginasDosPdfs): Fonte[] {
  const r: Fonte[] = [];
  for (const a of arquivos) {
    if (ehImagem(a)) r.push({ caminho: a });
    else if (ehPdf(a)) {
      r.push({ caminho: a, pagina: 1 });
      if (paginasDe(a, paginas) >= 2) r.push({ caminho: a, pagina: 2 });
    }
  }
  return r;
}

export function rotuloDaFonte(f: Fonte): string {
  return f.pagina ? `${nomeDe(f.caminho)} — página ${f.pagina}` : nomeDe(f.caminho);
}

/** Como o app chegou na escolha: pelo nome do arquivo, pela ordem das páginas do PDF, por palpite (ordem alfabética), só há uma arte, ou nada. */
export type Certeza = 'nome' | 'ordem' | 'palpite' | 'unica' | 'nenhuma';

/**
 * Chute inicial de qual arte é a frente e qual é o verso (o designer troca nos seletores), dizendo quanta certeza tem.
 * Imagens: nome com verso/contra/costas/trás/back é o verso; nome com capa/frente/front/cover é a frente; o resto, em ordem alfabética. Um PDF: página 1 frente, página 2 verso.
 */
export function analisarFrenteEVerso(arquivos: string[], paginas?: PaginasDosPdfs): { frente?: Fonte; verso?: Fonte; certeza: Certeza } {
  const imagens = arquivos.filter(ehImagem).sort((a, b) => nomeDe(a).localeCompare(nomeDe(b), 'pt-BR', { numeric: true }));
  if (imagens.length > 0) {
    const versoPorNome = imagens.find((i) => PISTA_DE_VERSO.test(semAcentoNome(i)));
    const candidatas = imagens.filter((i) => i !== versoPorNome);
    const frentePorNome = candidatas.find((i) => PISTA_DE_FRENTE.test(semAcentoNome(i)));
    const frente = frentePorNome ?? candidatas[0];
    const verso = versoPorNome ?? candidatas.find((i) => i !== frente);
    const pelaPista = Boolean(versoPorNome) && (Boolean(frentePorNome) || candidatas.length <= 1)
      || Boolean(frentePorNome) && (Boolean(versoPorNome) || candidatas.length === 2);
    const certeza: Certeza = imagens.length === 1 && !versoPorNome ? 'unica' : pelaPista ? 'nome' : 'palpite';
    return { ...(frente ? { frente: { caminho: frente } } : {}), ...(verso ? { verso: { caminho: verso } } : {}), certeza };
  }
  const pdf = arquivos.filter(ehPdf).sort((a, b) => nomeDe(a).localeCompare(nomeDe(b), 'pt-BR', { numeric: true }))[0];
  if (pdf) return paginasDe(pdf, paginas) >= 2 ? { frente: { caminho: pdf, pagina: 1 }, verso: { caminho: pdf, pagina: 2 }, certeza: 'ordem' } : { frente: { caminho: pdf, pagina: 1 }, certeza: 'unica' };
  return { certeza: 'nenhuma' };
}

export function frenteEVersoPadrao(arquivos: string[], paginas?: PaginasDosPdfs): { frente?: Fonte; verso?: Fonte } {
  const { certeza: _certeza, ...escolha } = analisarFrenteEVerso(arquivos, paginas);
  return escolha;
}
