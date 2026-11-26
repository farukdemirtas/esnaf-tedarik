/**
 * Mevcut oda kataloğuna temel gıda ürünleri ve stüdyo fotoğrafları ekler.
 * Aynı slug varsa yalnızca görseli günceller. Veri silmez.
 */
const { randomBytes } = require("node:crypto");
const { mkdir, readFile, writeFile } = require("node:fs/promises");
const path = require("node:path");
const { PrismaClient, Prisma } = require("@prisma/client");

const CH = "chamber-samsun";
const PHOTOS = path.join(__dirname, "assets", "photos");
const UPLOADS = process.env.UPLOAD_DIR ? path.resolve(process.env.UPLOAD_DIR) : path.resolve("storage/uploads");
const db = new PrismaClient();
const D = (n) => new Prisma.Decimal(n);

const SHELF = [
  { slug: "raf-aycicek-5l", name: "Ayçiçek Yağı 5 L Teneke", category: "Temel Gıda", brand: "Hasat Yağ (Demo)", unitType: "LITRE", unitAmount: 5, barcode: "8691000001001", photo: "oil-tin.jpg", units: 4, price: 1680, stock: 40, supplier: 0 },
  { slug: "raf-aycicek-1l", name: "Ayçiçek Yağı 1 L", category: "Temel Gıda", brand: "Hasat Yağ (Demo)", unitType: "LITRE", unitAmount: 1, barcode: "8691000001002", photo: "oil-bottle.jpg", units: 12, price: 620, stock: 80, supplier: 0 },
  { slug: "raf-seker-5kg", name: "Toz Şeker 5 kg", category: "Temel Gıda", brand: "Pancar Şeker (Demo)", unitType: "KG", unitAmount: 5, barcode: "8691000001003", photo: "sugar-bag.jpg", units: 4, price: 420, stock: 60, supplier: 0 },
  { slug: "raf-seker-25kg", name: "Toz Şeker 25 kg Çuval", category: "Temel Gıda", brand: "Pancar Şeker (Demo)", unitType: "KG", unitAmount: 25, barcode: "8691000001004", photo: "sugar-bag.jpg", units: 1, price: 1850, stock: 30, supplier: 0 },
  { slug: "raf-un-5kg", name: "Buğday Unu 5 kg", category: "Temel Gıda", brand: "Değirmen Un (Demo)", unitType: "KG", unitAmount: 5, barcode: "8691000001005", photo: "flour-sack.jpg", units: 4, price: 310, stock: 50, supplier: 0 },
  { slug: "raf-un-25kg", name: "Buğday Unu 25 kg Çuval", category: "Temel Gıda", brand: "Değirmen Un (Demo)", unitType: "KG", unitAmount: 25, barcode: "8691000001006", photo: "flour-sack.jpg", units: 1, price: 1280, stock: 25, supplier: 0 },
  { slug: "raf-spagetti", name: "Spagetti Makarna 500 g", category: "Temel Gıda", brand: "Sarıkulak (Demo)", unitType: "ADET", barcode: "8691000001007", photo: "pasta-pack.jpg", units: 20, price: 280, stock: 90, supplier: 0 },
  { slug: "raf-burgu", name: "Burgu Makarna 500 g", category: "Temel Gıda", brand: "Sarıkulak (Demo)", unitType: "ADET", barcode: "8691000001008", photo: "pasta-pack.jpg", units: 20, price: 270, stock: 70, supplier: 0 },
  { slug: "raf-bulgur-1", name: "Pilavlık Bulgur 1 kg", category: "Temel Gıda", brand: "Tarla Bakliyat (Demo)", unitType: "KG", unitAmount: 1, barcode: "8691000001009", photo: "bulgur.jpg", units: 10, price: 260, stock: 50, supplier: 0 },
  { slug: "raf-bulgur-5", name: "Pilavlık Bulgur 5 kg", category: "Temel Gıda", brand: "Tarla Bakliyat (Demo)", unitType: "KG", unitAmount: 5, barcode: "8691000001010", photo: "bulgur.jpg", units: 4, price: 980, stock: 20, supplier: 0 },
  { slug: "raf-nohut-1", name: "Nohut 1 kg", category: "Konserve ve Bakliyat", brand: "Tarla Bakliyat (Demo)", unitType: "KG", unitAmount: 1, barcode: "8691000001011", photo: "chickpeas.jpg", units: 10, price: 320, stock: 45, supplier: 0 },
  { slug: "raf-nohut-5", name: "Nohut 5 kg", category: "Konserve ve Bakliyat", brand: "Tarla Bakliyat (Demo)", unitType: "KG", unitAmount: 5, barcode: "8691000001012", photo: "chickpeas.jpg", units: 4, price: 1280, stock: 18, supplier: 0 },
  { slug: "raf-fasulye", name: "Kuru Fasulye 1 kg", category: "Konserve ve Bakliyat", brand: "Tarla Bakliyat (Demo)", unitType: "KG", unitAmount: 1, barcode: "8691000001013", photo: "white-beans.jpg", units: 10, price: 340, stock: 40, supplier: 0 },
  { slug: "raf-salca-1700", name: "Domates Salçası 1700 g", category: "Konserve ve Bakliyat", brand: "Bahçe Sofrası (Demo)", unitType: "ADET", barcode: "8691000001014", photo: "tomato-can.jpg", units: 6, price: 540, stock: 25, supplier: 0 },
  { slug: "raf-yumurta-30", name: "Yumurta 30'lu Viyol", category: "Kahvaltılık Ürünler", brand: "Çiftlik Yumurta (Demo)", unitType: "PAKET", barcode: "8691000001015", photo: "eggs-tray.jpg", units: 10, price: 1450, stock: 20, supplier: 0 },
  { slug: "raf-yumurta-15", name: "Yumurta 15'li Viyol", category: "Kahvaltılık Ürünler", brand: "Çiftlik Yumurta (Demo)", unitType: "PAKET", barcode: "8691000001016", photo: "eggs-tray.jpg", units: 12, price: 780, stock: 30, supplier: 0 },
  { slug: "raf-zeytin", name: "Yeşil Zeytin 1 kg", category: "Kahvaltılık Ürünler", brand: "Zeytinlik (Demo)", unitType: "KG", unitAmount: 1, barcode: "8691000001017", photo: "olives-jar.jpg", units: 8, price: 960, stock: 18, supplier: 0 },
  { slug: "raf-bal", name: "Süzme Çiçek Balı 850 g", category: "Kahvaltılık Ürünler", brand: "Kovan Bal (Demo)", unitType: "ADET", barcode: "8691000001018", photo: "honey-jar.jpg", units: 6, price: 1320, stock: 15, supplier: 0 },
  { slug: "raf-margarin", name: "Kahvaltılık Margarin 250 g", category: "Kahvaltılık Ürünler", brand: "Sofra (Demo)", unitType: "ADET", barcode: "8691000001019", photo: "margarine.jpg", units: 24, price: 540, stock: 35, supplier: 0 },
  { slug: "raf-tuz", name: "Sofra Tuzu 1,5 kg", category: "Temel Gıda", brand: "Tuzla (Demo)", unitType: "KG", unitAmount: 1.5, barcode: "8691000001020", photo: "salt-box.jpg", units: 12, price: 180, stock: 80, supplier: 0 },
  { slug: "raf-sirke", name: "Elma Sirkesi 1 L", category: "Temel Gıda", brand: "Sirke Evi (Demo)", unitType: "LITRE", unitAmount: 1, barcode: "8691000001021", photo: "vinegar-bottle.jpg", units: 12, price: 240, stock: 40, supplier: 0 },
  { slug: "raf-deterjan", name: "Toz Çamaşır Deterjanı 5 kg", category: "Temizlik Ürünleri", brand: "Parlak Ev (Demo)", unitType: "KG", unitAmount: 5, barcode: "8691000001022", photo: "detergent-box.jpg", units: 4, price: 890, stock: 30, supplier: 2, vat: 20 },
  { slug: "raf-havlu", name: "Kağıt Havlu 12'li", category: "Temizlik Ürünleri", brand: "Yumuşak Rulo (Demo)", unitType: "PAKET", barcode: "8691000001023", photo: "paper-towel.jpg", units: 6, price: 420, stock: 40, supplier: 2, vat: 20 },
  { slug: "raf-cop", name: "Büyük Boy Çöp Torbası", category: "Temizlik Ürünleri", brand: "Parlak Ev (Demo)", unitType: "PAKET", barcode: "8691000001024", photo: "trash-bags.jpg", units: 20, price: 310, stock: 50, supplier: 2, vat: 20 },
];

function brandSlug(name) {
  return (
    "marka-" +
    name
      .toLocaleLowerCase("tr")
      .replaceAll("ğ", "g")
      .replaceAll("ü", "u")
      .replaceAll("ş", "s")
      .replaceAll("ı", "i")
      .replaceAll("ö", "o")
      .replaceAll("ç", "c")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  );
}

async function putPhoto(file) {
  const buf = await readFile(path.join(PHOTOS, file));
  const key = `products/${randomBytes(12).toString("base64url")}.jpg`;
  const full = path.join(UPLOADS, key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, buf);
  return key;
}

async function categoryId(name) {
  const slug = brandSlug(name).replace(/^marka-/, "kat-");
  const existing = await db.category.findFirst({ where: { chamberId: CH, name } });
  if (existing) return existing.id;
  const created = await db.category.create({ data: { chamberId: CH, name, slug, sortOrder: 2, active: true } });
  return created.id;
}

async function brandId(name) {
  const slug = brandSlug(name);
  const existing = await db.brand.findUnique({ where: { name } });
  if (existing) return existing.id;
  const bySlug = await db.brand.findUnique({ where: { slug } });
  if (bySlug) return bySlug.id;
  const created = await db.brand.create({ data: { name, slug } });
  return created.id;
}

async function main() {
  const suppliers = await db.supplier.findMany({
    where: { status: "APPROVED", chambers: { some: { chamberId: CH, active: true } } },
    orderBy: { tradeName: "asc" },
    select: { id: true, tradeName: true },
  });
  if (suppliers.length === 0) throw new Error("Onaylı tedarikçi yok.");
  const norm = (s) => s.toLocaleLowerCase("tr");
  const food = suppliers.find((s) => norm(s.tradeName).includes("gıda")) ?? suppliers[0];
  const clean = suppliers.find((s) => norm(s.tradeName).includes("temizlik")) ?? suppliers[suppliers.length - 1];
  const pick = [food, food, clean];

  let created = 0;
  let refreshed = 0;
  for (const p of SHELF) {
    const photo = await putPhoto(p.photo);
    const supplierId = pick[p.supplier]?.id ?? food.id;
    const vat = p.vat ?? 10;
    let product = await db.product.findUnique({ where: { chamberId_slug: { chamberId: CH, slug: p.slug } }, include: { images: true } });
    if (!product) {
      product = await db.product.create({
        data: {
          chamberId: CH,
          name: p.name,
          slug: p.slug,
          barcode: p.barcode,
          brandId: await brandId(p.brand),
          categoryId: await categoryId(p.category),
          unitType: p.unitType,
          unitAmount: p.unitAmount,
          description: "Oda vitrini için stüdyo fotoğraflı toptan ürün.",
          status: "ACTIVE",
          images: { create: { path: photo } },
        },
        include: { images: true },
      });
      const offer = await db.supplierProduct.create({
        data: {
          supplierId,
          productId: product.id,
          sku: `R-${p.barcode.slice(-4)}`,
          packType: "KOLI",
          unitsPerPack: p.units,
          packPrice: p.price,
          unitPrice: D(p.price).div(p.units).toDecimalPlaces(2),
          vatRate: vat,
          minOrderQty: 1,
          orderStep: 1,
          stock: { create: { quantity: p.stock } },
        },
      });
      await db.stockMovement.create({ data: { supplierProductId: offer.id, change: p.stock, reason: "MANUAL", reference: "Vitrin başlangıç stoğu" } });
      created++;
    } else {
      if (product.images[0]) await db.productImage.update({ where: { id: product.images[0].id }, data: { path: photo } });
      else await db.productImage.create({ data: { productId: product.id, path: photo } });
      refreshed++;
    }
  }
  const total = await db.product.count({ where: { chamberId: CH, status: "ACTIVE" } });
  console.log(`Eklendi: ${created}, görseli güncellendi: ${refreshed}, aktif ürün: ${total}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
