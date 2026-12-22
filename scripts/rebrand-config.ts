import { prisma } from "@/lib/prisma";

// Idempotente: garante a linha singleton SystemConfig com o nome do produto.
// Corre: npx tsx scripts/rebrand-config.ts
async function main() {
  const config = await prisma.systemConfig.upsert({
    where: { id: "default" },
    update: { appName: "SuperCRM", timezone: "Africa/Luanda" },
    create: { id: "default", appName: "SuperCRM", timezone: "Africa/Luanda" },
  });
  console.log(`rebrand-config: SystemConfig[${config.id}] appName="${config.appName}"`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
