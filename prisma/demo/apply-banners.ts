/** Demo banner görsellerini ve alan ölçülerini günceller. */
import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db";

const ROOTS = [
  path.resolve("storage/uploads"),
  "C:\\Users\\omerf\\Downloads\\esnaf-tedarik\\storage\\uploads",
];
const BANNERS = path.join(__dirname, "assets", "banners");

const NEXT: Record<string, { file: string; title: string }> = {
  "home-top": { file: "home.jpg", title: "DEMO Kasım alım haftası" },
  "products-top": { file: "products.jpg", title: "DEMO Stokunu tamamla" },
};

async function put(key: string, buf: Buffer) {
  for (const root of ROOTS) {
    const full = path.join(root, key);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, buf);
  }
}

async function main() {
  await db.adSlot.updateMany({ where: { code: { in: ["home-top", "products-top"] } }, data: { width: 1200, height: 480 } });
  const ads = await db.advertisement.findMany({ include: { slot: true } });
  let n = 0;
  for (const ad of ads) {
    const next = NEXT[ad.slot.code];
    if (!next) continue;
    const buf = await readFile(path.join(BANNERS, next.file));
    const key = `ads/${randomBytes(12).toString("base64url")}.jpg`;
    await put(key, buf);
    await db.advertisement.update({ where: { id: ad.id }, data: { imagePath: key, title: next.title } });
    n++;
  }
  console.log(`Banner güncellendi: ${n}`);
}

main()
  .then(() => db.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await db.$disconnect();
    process.exit(1);
  });
