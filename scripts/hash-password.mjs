// Genera el hash de una contraseña de funcionario para la variable ADMIN_USERS.
// Uso: npm run hash-password   (pide la contraseña sin mostrarla)
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
rl._writeToOutput = (s) => { if (s.includes("Contraseña")) process.stdout.write(s); };
rl.question("Contraseña (mínimo 10 caracteres): ", (pw) => {
  rl.close();
  process.stdout.write("\n");
  if (pw.length < 10) { console.error("La contraseña debe tener al menos 10 caracteres."); process.exit(1); }
  const sal = randomBytes(16);
  const clave = scryptSync(pw, sal, 64);
  console.log(`scrypt:${sal.toString("base64")}:${clave.toString("base64")}`);
});
