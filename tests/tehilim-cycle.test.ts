import { describe, expect, it } from "vitest";
import { tehilimForDay } from "@/domain/tehilim-cycle";

describe("ciclo mensal de Tehilim", () => {
  it("cobre os 150 salmos em 30 dias, sem lacuna nem repetição (fora o 119 dividido)", () => {
    const read: number[] = [];
    for (let d = 1; d <= 30; d++) {
      const { from, to } = tehilimForDay(d, 30);
      for (let c = from; c <= to; c++) if (!(c === 119 && d === 26)) read.push(c);
    }
    expect(read).toEqual(Array.from({ length: 150 }, (_, i) => i + 1));
  });

  it("divide o salmo 119 nos dias 25 e 26", () => {
    expect(tehilimForDay(25, 30)).toEqual({ from: 119, to: 119, verses: "1–96" });
    expect(tehilimForDay(26, 29)).toEqual({ from: 119, to: 119, verses: "97–176" });
  });

  it("em mês de 29 dias, o dia 29 completa o livro", () => {
    expect(tehilimForDay(29, 29)).toEqual({ from: 140, to: 150 });
    expect(tehilimForDay(29, 30)).toEqual({ from: 140, to: 144 });
  });

  it("recusa dia fora do mês", () => {
    expect(() => tehilimForDay(0, 30)).toThrow();
    expect(() => tehilimForDay(31, 30)).toThrow();
  });
});
