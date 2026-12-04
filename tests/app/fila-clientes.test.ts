import { describe, expect, it } from 'vitest';
import { vizinhosDaFila } from '../../src/app/fila-clientes';

describe('vizinhos da fila de clientes', () => {
  const primeiro = { caminho: 'Shopee/Maria', nome: 'Maria' };
  const segundo = { caminho: 'Avulso/Maria', nome: 'Maria' };
  const ultimo = { caminho: 'Ana', nome: 'Ana' };
  const fila = [primeiro, segundo, ultimo];

  it('segue a ordem da fila e distingue pastas com o mesmo nome', () => {
    expect(vizinhosDaFila(fila, segundo.caminho)).toEqual({ anterior: primeiro, proximo: ultimo });
  });

  it('não dá a volta nas extremidades nem seleciona outra pasta se a atual foi filtrada', () => {
    expect(vizinhosDaFila(fila, primeiro.caminho)).toEqual({ anterior: undefined, proximo: segundo });
    expect(vizinhosDaFila(fila, ultimo.caminho)).toEqual({ anterior: segundo, proximo: undefined });
    expect(vizinhosDaFila(fila, 'filtrado')).toEqual({ anterior: undefined, proximo: undefined });
    expect(vizinhosDaFila([], primeiro.caminho)).toEqual({ anterior: undefined, proximo: undefined });
  });
});
