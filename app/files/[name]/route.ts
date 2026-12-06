import { connection, type NextRequest } from "next/server";
import { checkAccessLink, isAdmin } from "@/lib/auth";
import { getUpload } from "@/lib/files";

// Serves a private file uploaded in /admin (e.g. a certificate).
// Only you (logged in to admin) or someone with a 7-day link you sent them can open it.
export async function GET(request: NextRequest, ctx: RouteContext<"/files/[name]">) {
  await connection();
  const { name } = await ctx.params;
  const q = request.nextUrl.searchParams;

  const allowed =
    checkAccessLink(`/files/${name}`, q.get("exp"), q.get("sig"), Date.now()) || (await isAdmin());
  if (!allowed) {
    return new Response(
      "This file is private. Please request a copy on the website — the owner will send you a link.",
      { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }

  const file = await getUpload(name);
  if (!file) return new Response("File not found, or the link has expired.", { status: 404 });

  const fileName = (file.name || `file.${file.ext}`).replace(/"/g, "");
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.type,
      "Content-Disposition": `${q.has("download") ? "attachment" : "inline"}; filename="${fileName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
