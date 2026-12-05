/** Seções do sidur, na ordem do dia e do Shabat. */
export const SIDDUR_SECTIONS = [
  { value: "cabalat-shabat", label: "Cabalat Shabat" },
  { value: "shacharit", label: "Shacharit" },
  { value: "mincha", label: "Minchá" },
  { value: "arvit", label: "Arvit" },
  { value: "havdala", label: "Motsaê Shabat · Havdalá" },
  { value: "berachot", label: "Berachot" },
  { value: "encerramento", label: "Encerramento" },
] as const;

export type SiddurSection = (typeof SIDDUR_SECTIONS)[number]["value"];
export const sectionLabel = (v: string) => SIDDUR_SECTIONS.find((s) => s.value === v)?.label ?? v;
