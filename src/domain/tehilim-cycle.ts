/**
 * Ciclo mensal de Tehilim: os 150 salmos divididos pelos dias do mês hebraico, na divisão
 * tradicional impressa nos livros de Tehilim. Em mês de 29 dias, o dia 29 lê também o do dia 30.
 */
const DAYS: [number, number][] = [
  [1, 9], [10, 17], [18, 22], [23, 28], [29, 34], [35, 38], [39, 43], [44, 48], [49, 54], [55, 59],
  [60, 65], [66, 68], [69, 71], [72, 76], [77, 78], [79, 82], [83, 87], [88, 89], [90, 96], [97, 103],
  [104, 105], [106, 107], [108, 112], [113, 118], [119, 119], [119, 119], [120, 134], [135, 139], [140, 144], [145, 150],
];

export interface TehilimDay {
  from: number;
  to: number;
  /** Nos dias 25 e 26 o salmo 119 é dividido: versículos 1–96 e 97–176. */
  verses?: string;
}

export function tehilimForDay(hebrewDay: number, monthLength: 29 | 30): TehilimDay {
  if (hebrewDay < 1 || hebrewDay > 30) throw new RangeError("dia do mês hebraico inválido");
  if (hebrewDay === 25) return { from: 119, to: 119, verses: "1–96" };
  if (hebrewDay === 26) return { from: 119, to: 119, verses: "97–176" };
  const [from] = DAYS[hebrewDay - 1]!;
  const to = hebrewDay === 29 && monthLength === 29 ? 150 : DAYS[hebrewDay - 1]![1];
  return { from, to };
}
