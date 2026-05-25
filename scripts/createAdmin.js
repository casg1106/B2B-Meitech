/**
 * Crea o promueve un usuario a ADMIN con login por email/contraseña.
 * Requiere emailVerified (el registro normal lo pide vía mail; aquí lo marcamos al crear).
 *
 * Uso:
 *   node scripts/createAdmin.js <email> <contraseña> [nombre]
 *   node scripts/createAdmin.js <email> --generate [nombre]
 *
 * Variables alternativas: ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env");
if (fs.existsSync(envPath)) {
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const k = t.slice(0, eq);
    let v = t.slice(eq + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

const prisma = new PrismaClient();

function parseArgs() {
  const argv = process.argv.slice(2);
  let email = process.env.ADMIN_EMAIL;
  let password = process.env.ADMIN_PASSWORD;
  let name = process.env.ADMIN_NAME || "";
  let generate = false;

  if (argv[0] === "--help" || argv[0] === "-h") {
    return { help: true };
  }

  if (argv.length > 0) {
    email = argv[0];
  }
  if (argv[1] === "--generate") {
    generate = true;
    name = argv[2] || name;
  } else if (argv.length > 1) {
    password = argv[1];
    name = argv[2] || name;
  }

  return { email, password, name, generate };
}

async function main() {
  const parsed = parseArgs();
  if (parsed.help) {
    console.log(`Uso:
  node scripts/createAdmin.js <email> <contraseña> [nombre]
  node scripts/createAdmin.js <email> --generate [nombre]
  ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/createAdmin.js`);
    process.exit(0);
  }

  let { email, password, name, generate } = parsed;
  if (!email) {
    console.error("Falta el email.");
    process.exit(1);
  }

  if (generate) {
    password = crypto.randomBytes(18).toString("base64url");
    console.log("Contraseña generada (guárdala; no se vuelve a mostrar en BD):");
    console.log(password);
  }

  if (!password) {
    console.error("Falta la contraseña o usa --generate.");
    process.exit(1);
  }

  const emailNorm = String(email).toLowerCase().trim();
  const hash = await bcrypt.hash(password, 12);

  const activeEvent = await prisma.event.findFirst({
    where: { isActive: true, isArchived: false },
    select: { id: true },
  });

  const existing = await prisma.user.findUnique({
    where: { email: emailNorm },
  });

  const baseData = {
    role: "ADMIN",
    roleChosen: true,
    passwordHash: hash,
    emailVerified: new Date(),
    updatedAt: new Date(),
  };

  if (activeEvent?.id) {
    baseData.eventId = activeEvent.id;
  }

  if (existing) {
    await prisma.user.update({
      where: { email: emailNorm },
      data: {
        ...baseData,
        name: name || existing.name || "",
      },
    });
    console.log("Usuario existente actualizado a ADMIN:", emailNorm);
  } else {
    await prisma.user.create({
      data: {
        id: crypto.randomUUID(),
        email: emailNorm,
        name: name || "",
        ...baseData,
      },
    });
    console.log("Admin creado:", emailNorm);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
