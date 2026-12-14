// Solo para el servidor: envío de correos con Resend (https://resend.com) usando su API HTTP
/** true si el envío de correos está configurado */
export const correoConfigurado = () => !!process.env.RESEND_API_KEY && !!process.env.EMAIL_REMITENTE;

export async function enviarCorreo(para: string, asunto: string, html: string, texto: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_REMITENTE, to: [para], subject: asunto, html, text: texto }),
  });
  if (!r.ok) throw new Error(`Resend respondió ${r.status}: ${await r.text().catch(() => "")}`);
}
