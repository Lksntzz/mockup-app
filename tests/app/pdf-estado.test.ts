import { describe, expect, test } from 'vitest';
import { LIMITE_DEMORA_MS, formatarTempo, pdfsNovos, textoDoEstadoPdf, type EstadoPdf } from '../../src/app/pdf-estado';

describe('formatarTempo', () => {
  test.each([[0, '0:00'], [999, '0:00'], [23_400, '0:23'], [65_000, '1:05'], [600_000, '10:00']])('%i ms -> %s', (ms, t) => expect(formatarTempo(ms)).toBe(t));
  test('negativo não quebra', () => expect(formatarTempo(-5)).toBe('0:00'));
});

describe('pdfsNovos', () => {
  test('só PDFs que não estavam antes, sem diferenciar maiúscula na extensão', () => {
    expect(pdfsNovos(['a.pdf', 'b.png'], ['a.pdf', 'b.png', 'c.PDF', 'd.cdr'])).toEqual(['c.PDF']);
  });
  test('PDF sobrescrito (mesmo nome) não conta como novo: a tela decide pelo fim do Corel', () => {
    expect(pdfsNovos(['a.pdf'], ['a.pdf'])).toEqual([]);
  });
});

describe('textoDoEstadoPdf', () => {
  const inicio = 1_000_000;
  const gerando = (extra: Partial<Extract<EstadoPdf, { fase: 'gerando' }>> = {}): EstadoPdf => ({ fase: 'gerando', inicio, antes: [], ...extra });
  test('gerando mostra o tempo que já passou', () => {
    expect(textoDoEstadoPdf(gerando(), inicio + 23_000)).toEqual({ texto: 'Gerando PDF no Corel… 0:23', tom: 'andamento' });
  });
  test('quando o PDF já apareceu na pasta, diz que está finalizando', () => {
    expect(textoDoEstadoPdf(gerando({ novo: 'x.pdf' }), inicio + 40_000).texto).toBe('PDF x.pdf apareceu na pasta. Finalizando… 0:40');
  });
  test('passou do limite: avisa que o Corel pode ter travado, sem parar o cronômetro', () => {
    const r = textoDoEstadoPdf(gerando(), inicio + LIMITE_DEMORA_MS + 5_000);
    expect(r.tom).toBe('aviso');
    expect(r.texto).toContain('2:05');
    expect(r.texto).toContain('Corel');
  });
  test('pronto e erro', () => {
    expect(textoDoEstadoPdf({ fase: 'pronto', nome: 'x.pdf', ate: inicio + 90_000 }, inicio)).toEqual({ texto: 'PDF pronto: x.pdf', tom: 'ok' });
    expect(textoDoEstadoPdf({ fase: 'erro', motivo: 'Corel fechado' }, inicio)).toEqual({ texto: 'Não gerou o PDF: Corel fechado', tom: 'erro' });
  });
});
