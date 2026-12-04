import { describe, expect, it } from 'vitest';
import { ajustesDaArteSubstituta } from '../../src/app/substituir-arte';

const a = { wireo: 'preto', elastico: 'rosa', tassel: 'nenhum' };
const b = { wireo: 'branco', elastico: 'azul', tassel: 'branco' };
const atual = {
  escolhas: [a, b],
  ajustes: [null, { zoom: 1.2, x: 0.1 }],
  ajustesVerso: [null, { zoom: 1.1, y: -0.1 }],
  selecionada: 1,
};
describe('ajustes ao atualizar a arte', () => {
  it('transfere os ajustes da capa ativa para uma nova arte com uma só capa', () => {
    expect(ajustesDaArteSubstituta(atual, 1, false)).toEqual({
      escolhas: [b], ajustes: [atual.ajustes[1]], ajustesVerso: [atual.ajustesVerso[1]], selecionada: 0,
    });
  });
  it('mantém a ordem no mesmo arquivo e na substituição de várias capas', () => {
    expect(ajustesDaArteSubstituta(atual, 1, true)).toBe(atual);
    expect(ajustesDaArteSubstituta(atual, 3, false)).toBe(atual);
  });
  it('mantém as cores quando a capa não tem ajuste manual', () => {
    expect(ajustesDaArteSubstituta({ escolhas: [a] }, 1, false)).toEqual({
      escolhas: [a], ajustes: [null], ajustesVerso: [null], selecionada: 0,
    });
  });
});
