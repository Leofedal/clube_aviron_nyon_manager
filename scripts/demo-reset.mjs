// Remet à zéro la base de la démo en ligne : applique les migrations puis relance le seed.
// À lancer le jour de la présentation (les sorties « en cours » et les statistiques du mois
// sont calculées par rapport au moment du seed).
//
//   npm run demo:reset            demande confirmation
//   npm run demo:reset -- --oui   sans confirmation
//
// Les adresses de la base de démo sont lues dans .env.demo (jamais dans .env),
// pour ne pas effacer par erreur la base de développement, ni l'inverse.
import { config } from "dotenv";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";

const FILE = ".env.demo";
if (!existsSync(FILE)) {
  console.error(`✖ Fichier ${FILE} introuvable. Copiez .env.demo.example en ${FILE} et remplissez-le.`);
  process.exit(1);
}
const env = { ...process.env };
config({ path: FILE, override: true, processEnv: env, quiet: true });

for (const key of ["DATABASE_URL", "DIRECT_URL", "SEED_ADMIN_PASSWORD"]) {
  if (!env[key]) {
    console.error(`✖ ${key} manquant dans ${FILE}.`);
    process.exit(1);
  }
}

let target;
try {
  const u = new URL(env.DIRECT_URL);
  target = `${u.hostname}${u.pathname}`;
} catch {
  console.error("✖ DIRECT_URL n'est pas une adresse PostgreSQL valide.");
  process.exit(1);
}

console.log(`Base visée : ${target}`);
console.log("Toutes les données de cette base vont être EFFACÉES puis remplacées par les données de démonstration.");
if (!process.argv.includes("--oui")) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question('Tapez « oui » pour continuer : ')).trim().toLowerCase();
  rl.close();
  if (answer !== "oui") {
    console.log("Annulé.");
    process.exit(0);
  }
}

// Le seed refuse NODE_ENV=production : on le force à « development » pour cette commande uniquement.
env.NODE_ENV = "development";
const run = (args) => spawnSync("npx", ["prisma", ...args], { stdio: "inherit", env, shell: true }).status ?? 1;

console.log("\n→ Migrations…");
if (run(["migrate", "deploy"]) !== 0) process.exit(1);
console.log("\n→ Données de démonstration…");
if (run(["db", "seed"]) !== 0) process.exit(1);
console.log("\n✔ Démo prête. Ouvrez le site une fois pour « réveiller » la base avant la présentation.");
