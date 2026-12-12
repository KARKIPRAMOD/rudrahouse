import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Origin, ProductKind } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// Traditional associations, as commonly given in the Shiva Purana and later texts.
// Copy is deliberately descriptive: we state tradition, not medical or guaranteed outcomes.
const MUKHI: Record<number, { sanskrit: string; deity: string; planet: string | null; note: string }> = {
  1: { sanskrit: "एकमुखी", deity: "Shiva", planet: "Sun", note: "the bead of Shiva himself, kept for meditation and puja" },
  2: { sanskrit: "द्विमुखी", deity: "Ardhanarishvara", planet: "Moon", note: "associated with unity in relationships" },
  3: { sanskrit: "त्रिमुखी", deity: "Agni", planet: "Mars", note: "associated with fire and letting go of the past" },
  4: { sanskrit: "चतुर्मुखी", deity: "Brahma", planet: "Jupiter", note: "worn by students and those who teach" },
  5: { sanskrit: "पंचमुखी", deity: "Kalagni Rudra", planet: "Jupiter", note: "the everyday bead, used for japa malas" },
  6: { sanskrit: "षण्मुखी", deity: "Kartikeya", planet: "Venus", note: "associated with focus and steadiness" },
  7: { sanskrit: "सप्तमुखी", deity: "Mahalakshmi", planet: "Saturn", note: "associated with abundance and steady work" },
  8: { sanskrit: "अष्टमुखी", deity: "Ganesha", planet: "Rahu", note: "associated with removing obstacles at a beginning" },
  9: { sanskrit: "नवमुखी", deity: "Durga", planet: "Ketu", note: "worn during Navratri, associated with courage" },
  10: { sanskrit: "दशमुखी", deity: "Vishnu", planet: null, note: "associated with protection" },
  11: { sanskrit: "एकादशमुखी", deity: "Hanuman", planet: null, note: "associated with Hanuman and the eleven Rudras" },
  12: { sanskrit: "द्वादशमुखी", deity: "Surya", planet: "Sun", note: "associated with radiance and leadership" },
  13: { sanskrit: "त्रयोदशमुखी", deity: "Indra", planet: "Venus", note: "associated with attraction and fulfilment" },
  14: { sanskrit: "चतुर्दशमुखी", deity: "Shiva", planet: "Saturn", note: "known as Deva Mani, rare and long prized" },
};

// Base prices in INR paise for a regular Nepal bead. Rarer faces cost more.
const NEPAL_BASE: Record<number, number> = {
  2: 1_200_00, 3: 900_00, 4: 700_00, 5: 350_00, 6: 650_00, 7: 1_100_00, 8: 3_500_00,
  9: 4_500_00, 10: 5_500_00, 11: 6_500_00, 12: 9_500_00, 13: 14_000_00, 14: 32_000_00,
};

function nepalVariants(mukhi: number) {
  const base = NEPAL_BASE[mukhi];
  const xray = mukhi >= 8;
  return [
    { label: "Regular · 18–20 mm", sizeMm: 19, price: base, stock: 24, certLab: "Independent lab", xray },
    { label: "Medium · 21–23 mm", sizeMm: 22, price: Math.round(base * 1.6), stock: 12, certLab: "Independent lab", xray },
    { label: "Collector · 24 mm+", sizeMm: 25, price: Math.round(base * 2.8), compareAtPrice: Math.round(base * 3.2), stock: 4, certLab: "Independent lab", xray: true },
  ];
}

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.variant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  const [nepal, java, malas, special] = await Promise.all([
    prisma.category.create({ data: { slug: "nepal-beads", name: "Nepal beads", sortOrder: 1, description: "Large, deep-grooved beads from the hills of eastern Nepal." } }),
    prisma.category.create({ data: { slug: "java-beads", name: "Java beads", sortOrder: 2, description: "Small, dense beads from Indonesia, light enough to wear every day." } }),
    prisma.category.create({ data: { slug: "malas-bracelets", name: "Malas & bracelets", sortOrder: 3, description: "Strung for japa and daily wear, knotted between every bead." } }),
    prisma.category.create({ data: { slug: "rare-beads", name: "Rare beads", sortOrder: 4, description: "One-mukhi and other rare forms, each with its own report." } }),
  ]);

  let sku = 1000;
  const nextSku = (p: string) => `${p}-${sku++}`;

  // 1 mukhi: the round Nepal form is extraordinarily rare; we sell the half-moon form and say so.
  await prisma.product.create({
    data: {
      slug: "1-mukhi-half-moon-rudraksha",
      name: "1 Mukhi Rudraksha (half-moon)",
      sanskritName: MUKHI[1].sanskrit,
      mukhi: 1,
      origin: Origin.INDIA,
      kind: ProductKind.BEAD,
      deity: MUKHI[1].deity,
      planet: MUKHI[1].planet,
      featured: true,
      categoryId: special.id,
      summary: "The crescent-shaped one-face bead from South India, X-rayed and lab-certified.",
      description:
        "The one-face rudraksha is traditionally held to be Shiva himself. The round Nepal form almost never appears on the open market, so beware of anyone selling it cheaply: this is the half-moon (kaju) form, which is genuine and naturally one-faced. Each bead is X-rayed to confirm a single internal seed chamber and ships with its lab report.",
      variants: {
        create: [
          { sku: nextSku("RH1"), label: "Regular · 20–24 mm", sizeMm: 22, price: 2_100_00, stock: 15, certLab: "Independent lab", xray: true },
          { sku: nextSku("RH1"), label: "Collector · 28 mm+", sizeMm: 29, price: 4_800_00, stock: 5, certLab: "Independent lab", xray: true, sortOrder: 1 },
        ],
      },
    },
  });

  for (let m = 2; m <= 14; m++) {
    const info = MUKHI[m];
    await prisma.product.create({
      data: {
        slug: `${m}-mukhi-nepal-rudraksha`,
        name: `${m} Mukhi Nepal Rudraksha`,
        sanskritName: info.sanskrit,
        mukhi: m,
        origin: Origin.NEPAL,
        kind: ProductKind.BEAD,
        deity: info.deity,
        planet: info.planet,
        featured: [5, 7, 11, 14].includes(m),
        categoryId: m >= 12 ? special.id : nepal.id,
        summary: `A ${m}-face bead from Nepal, ${info.note}.`,
        description: `Each ${m} mukhi bead is checked face by face: every line must run unbroken from the top of the bead to the bottom. Traditionally it is linked with ${info.deity}${info.planet ? ` and the planet ${info.planet}` : ""}, ${info.note}. Its size and weight are measured, and it is certified by an independent lab before it is listed${m >= 8 ? ", with an X-ray to count the inner seed chambers" : ""}.`,
        variants: { create: nepalVariants(m).map((v, i) => ({ ...v, sku: nextSku(`RH${m}N`), sortOrder: i })) },
      },
    });
  }

  for (const m of [5, 6, 8]) {
    const info = MUKHI[m];
    await prisma.product.create({
      data: {
        slug: `${m}-mukhi-java-rudraksha`,
        name: `${m} Mukhi Java Rudraksha`,
        sanskritName: info.sanskrit,
        mukhi: m,
        origin: Origin.INDONESIA,
        kind: ProductKind.BEAD,
        deity: info.deity,
        planet: info.planet,
        categoryId: java.id,
        summary: `A small, dense ${m}-face bead from Java, easy to wear daily.`,
        description: `Java beads are smaller and smoother than Nepal beads, with finer face lines. They are the same species and grow on the same tree; only the soil and climate differ. Each bead is checked under magnification for unbroken faces and certified before it is listed.`,
        variants: {
          create: [
            { sku: nextSku(`RH${m}J`), label: "Regular · 8–10 mm", sizeMm: 9, price: Math.round(NEPAL_BASE[m] * 0.45), stock: 40, certLab: "Independent lab" },
            { sku: nextSku(`RH${m}J`), label: "Large · 11–13 mm", sizeMm: 12, price: Math.round(NEPAL_BASE[m] * 0.7), stock: 18, certLab: "Independent lab", sortOrder: 1 },
          ],
        },
      },
    });
  }

  await prisma.product.create({
    data: {
      slug: "5-mukhi-japa-mala-108",
      name: "5 Mukhi Japa Mala, 108 + 1",
      sanskritName: "जपमाला",
      mukhi: 5,
      origin: Origin.NEPAL,
      kind: ProductKind.MALA,
      deity: MUKHI[5].deity,
      planet: MUKHI[5].planet,
      featured: true,
      categoryId: malas.id,
      summary: "108 matched five-face beads and a sumeru bead, hand-knotted on cotton.",
      description:
        "A mala for daily japa. 108 five-face beads, matched for size, are strung on cotton thread with a knot between every bead so they never rub, finished with a sumeru (guru) bead. Each mala comes with a certificate for the beads.",
      variants: {
        create: [
          { sku: nextSku("RHM5"), label: "6 mm Java beads", sizeMm: 6, price: 1_450_00, stock: 30, certLab: "Independent lab" },
          { sku: nextSku("RHM5"), label: "8 mm Java beads", sizeMm: 8, price: 1_950_00, stock: 20, certLab: "Independent lab", sortOrder: 1 },
          { sku: nextSku("RHM5"), label: "12 mm Nepal beads", sizeMm: 12, price: 4_900_00, compareAtPrice: 5_600_00, stock: 8, certLab: "Independent lab", sortOrder: 2 },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      slug: "5-mukhi-silver-bracelet",
      name: "5 Mukhi Bracelet, silver caps",
      sanskritName: "पंचमुखी कंगन",
      mukhi: 5,
      origin: Origin.INDONESIA,
      kind: ProductKind.BRACELET,
      deity: MUKHI[5].deity,
      planet: MUKHI[5].planet,
      categoryId: malas.id,
      summary: "Twenty-one Java beads with 925 silver caps on a stretch cord.",
      description:
        "Twenty-one matched five-face Java beads, each capped in 925 sterling silver, on a durable stretch cord. Take it off before bathing to keep the beads in good condition.",
      variants: {
        create: [
          { sku: nextSku("RHB5"), label: "Small wrist · 16 cm", sizeMm: 8, price: 1_650_00, stock: 15, certLab: "Independent lab" },
          { sku: nextSku("RHB5"), label: "Medium wrist · 18 cm", sizeMm: 8, price: 1_750_00, stock: 15, certLab: "Independent lab", sortOrder: 1 },
          { sku: nextSku("RHB5"), label: "Large wrist · 20 cm", sizeMm: 8, price: 1_850_00, stock: 10, certLab: "Independent lab", sortOrder: 2 },
        ],
      },
    },
  });

  const count = await prisma.product.count();
  console.log(`Seeded ${count} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
