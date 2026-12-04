/** Anterior/próximo seguem a fila já filtrada, sem voltar do fim para o começo. */
export function vizinhosDaFila<T extends { caminho: string }>(
  fila: readonly T[], atual: string,
): { anterior: T | undefined; proximo: T | undefined } {
  const i = fila.findIndex((c) => c.caminho === atual);
  return { anterior: i > 0 ? fila[i - 1] : undefined, proximo: i >= 0 ? fila[i + 1] : undefined };
}
