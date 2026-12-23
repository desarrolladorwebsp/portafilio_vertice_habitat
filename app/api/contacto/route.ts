// Portfolio demo. Validate receipt without logging, storing or forwarding contact data.
export async function POST(request: Request) {
  const invalid = () => Response.json({ received: false }, { status: 400 });
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 24000
  )
    return invalid();
  const data = await request.json().catch(() => null);
  if (
    !data ||
    typeof data.nombre !== "string" ||
    !data.nombre.trim() ||
    data.nombre.length > 120 ||
    typeof data.correo !== "string" ||
    data.correo.length > 254 ||
    !/^\S+@[^@\s]+\.[^@\s]+$/.test(data.correo) ||
    typeof data.idea !== "string" ||
    !data.idea.trim() ||
    data.idea.length > 3000
  )
    return invalid();
  return Response.json({ received: true });
}
