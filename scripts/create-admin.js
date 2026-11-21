import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import readline from "node:readline";

const prisma = new PrismaClient();

function ask(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans.trim());
    });
  });
}

async function main() {
  console.log("Create or reset an Admin account for Danni Flaire Portfolio\n");

  const emailInput = process.env.ADMIN_EMAIL || (await ask("Admin Email: "));
  if (!emailInput || !emailInput.includes("@")) {
    console.error("Invalid email address.");
    process.exit(1);
  }

  const passwordInput =
    process.env.ADMIN_PASSWORD || (await ask("Admin Password (min 8 chars): "));
  if (!passwordInput || passwordInput.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  const email = emailInput.toLowerCase();
  const passwordHash = await bcrypt.hash(passwordInput, 12);

  const admin = await prisma.admin.upsert({
    where: { email },
    update: { passwordHash, tokenVersion: { increment: 1 } },
    create: { email, passwordHash },
  });

  console.log(`\nAdmin account successfully created/updated: ${admin.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
