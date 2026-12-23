import { renderOg } from "@/lib/og";
import { findPublic } from "@/lib/services/certificates";

export const runtime = "nodejs";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const cert = await findPublic((await params).slug);
  if (!cert) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(renderOg(cert)), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" },
  });
}
