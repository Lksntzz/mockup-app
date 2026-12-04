import type { Cliente } from '../main/clientes';
import type { MockupApi } from './global';

type Api = Pick<MockupApi, 'clientePreviaListar' | 'clientePreviaImagem'>;
const LOTE = 12;

function imagemDeBytes(imagem: HTMLImageElement, bytes: Uint8Array): void {
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
  const liberar = () => URL.revokeObjectURL(url);
  imagem.addEventListener('load', liberar, { once: true });
  imagem.addEventListener('error', liberar, { once: true });
  imagem.src = url;
}

function mostrarAmpliada(api: Api, c: Cliente, nome: string): void {
  const janela = document.getElementById('cliente-previa-janela') as HTMLDialogElement;
  const titulo = document.getElementById('cliente-previa-titulo')!;
  const area = document.getElementById('cliente-previa-area')!;
  const estado = document.createElement('p');
  estado.setAttribute('role', 'status');
  estado.textContent = 'Carregando imagem…';
  titulo.textContent = nome;
  area.replaceChildren(estado);
  if (!janela.open) {
    janela.addEventListener('close', () => { if (!janela.open) area.replaceChildren(); }, { once: true });
    janela.showModal();
  }

  void api.clientePreviaImagem(c.caminho, nome, 'ampliada').then(bytes => {
    if (!janela.open || !area.contains(estado)) return;
    const imagem = document.createElement('img');
    imagem.alt = nome;
    imagemDeBytes(imagem, bytes);
    area.replaceChildren(imagem);
  }).catch(() => {
    if (janela.open && area.contains(estado)) estado.textContent = 'Não consegui ampliar este mockup. Confira se ele ainda está na pasta MKP.';
  });
}

/** Montada sob demanda quando o operador abre Arquivos e prévias. */
export function painelPreviaCliente(api: Api, c: Cliente): HTMLElement {
  const secao = document.createElement('section');
  secao.className = 'cliente-previa';
  const titulo = document.createElement('h4');
  titulo.textContent = 'Prévia dos mockups';
  const estado = document.createElement('p');
  estado.setAttribute('role', 'status');
  estado.textContent = 'Conferindo arquivos…';
  secao.append(titulo, estado);

  let leitura = 0;
  const carregar = async () => {
    const rodada = ++leitura;
    try {
      const arquivos = await api.clientePreviaListar(c.caminho);
      if (rodada !== leitura) return;
      const checklist = document.createElement('ul');
      checklist.className = 'cliente-previa-arquivos';
      for (const [rotulo, lista] of [['PDF', arquivos.pdfs], ['CDR', arquivos.cdrs]] as const) {
        const item = document.createElement('li');
        const ativos = lista.filter(nome => !/^c[oó]pia_de_seguran[cç]a/i.test(nome));
        item.className = ativos.length ? 'cliente-previa-presente' : 'cliente-previa-ausente';
        item.textContent = ativos.length ? `${ativos.length} ${rotulo}` : `Sem ${rotulo}`;
        checklist.append(item);
      }

      if (arquivos.mockups.length === 0) {
        estado.textContent = 'Nenhum mockup encontrado na pasta MKP.';
        secao.replaceChildren(titulo, checklist, estado);
        return;
      }
      const grade = document.createElement('div');
      grade.className = 'cliente-previa-grade';
      const mais = document.createElement('button');
      mais.type = 'button';
      mais.className = 'secundario';
      const quantidade = document.createElement('p');
      quantidade.className = 'dica';
      secao.replaceChildren(titulo, checklist, quantidade, grade, mais);
      let exibidos = 0;
      function exibirLote(): void {
        const nomes = arquivos.mockups.slice(exibidos, exibidos + LOTE);
        exibidos += nomes.length;
        quantidade.textContent = `${exibidos} de ${arquivos.mockups.length} ${arquivos.mockups.length === 1 ? 'mockup' : 'mockups'}`;
        mais.hidden = exibidos >= arquivos.mockups.length;
        mais.textContent = `Mostrar mais (${arquivos.mockups.length - exibidos})`;
        const itens = nomes.map(nome => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'cliente-previa-item';
          b.setAttribute('aria-label', `Ampliar ${nome}`);
          const moldura = document.createElement('span');
          moldura.className = 'cliente-previa-thumb';
          moldura.textContent = 'Carregando…';
          const nomeEl = document.createElement('span');
          nomeEl.className = 'cliente-previa-nome';
          nomeEl.textContent = nome;
          b.append(moldura, nomeEl);
          b.addEventListener('click', () => mostrarAmpliada(api, c, nome));
          grade.append(b);
          return { nome, moldura };
        });
        // Limita paralelismo sem bloquear a fila; parar se a lista for redesenhada.
        let cursor = 0;
        const ler = async () => {
          while (cursor < itens.length && secao.isConnected && rodada === leitura) {
            const { nome, moldura } = itens[cursor++]!;
            try {
              const bytes = await api.clientePreviaImagem(c.caminho, nome, 'miniatura');
              if (!moldura.isConnected || rodada !== leitura) continue;
              const imagem = document.createElement('img');
              imagem.alt = '';
              imagemDeBytes(imagem, bytes);
              moldura.replaceChildren(imagem);
            } catch {
              moldura.textContent = 'Prévia indisponível';
            }
          }
        };
        mais.disabled = true;
        void Promise.all([ler(), ler(), ler()]).finally(() => { mais.disabled = false; });
      }
      mais.addEventListener('click', exibirLote);
      exibirLote();
    } catch {
      if (rodada !== leitura) return;
      estado.textContent = 'Não consegui conferir os arquivos. Verifique se a pasta do cliente ainda está acessível.';
      const tentar = document.createElement('button');
      tentar.type = 'button';
      tentar.className = 'secundario';
      tentar.textContent = 'Tentar novamente';
      tentar.addEventListener('click', () => {
        tentar.remove();
        estado.textContent = 'Conferindo arquivos…';
        void carregar();
      });
      secao.replaceChildren(titulo, estado, tentar);
    }
  };
  queueMicrotask(() => { if (secao.isConnected) void carregar(); });
  return secao;
}
