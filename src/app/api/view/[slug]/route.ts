import { rateLimit } from "@/lib/ratelimit";
import { recordView } from "@/lib/services/certificates";
import { clientIp } from "@/lib/session";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const ip = await clientIp();
    await rateLimit(`view:${ip}`, 120, 3600);
    await recordView((await params).slug, ip, req.headers.get("user-agent") ?? "");
  } catch {
    // Counting is best effort and must never break a reveal.
  }
  return new Response(null, { status: 204 });
}
