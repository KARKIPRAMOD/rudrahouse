export const ORIGIN_LABEL = { NEPAL: "Nepal", INDONESIA: "Java, Indonesia", INDIA: "South India" } as const;
export const KIND_LABEL = { BEAD: "Single bead", MALA: "Mala", BRACELET: "Bracelet" } as const;
export type Origin = keyof typeof ORIGIN_LABEL;
export type Kind = keyof typeof KIND_LABEL;
