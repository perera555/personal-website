import { connection, type NextRequest } from "next/server";
import { getCvFile } from "@/lib/cv";

// Serves the uploaded CV PDF. /cv/file opens it in the browser, /cv/file?download=1 downloads it.
export async function GET(request: NextRequest) {
  await connection(); // always read the latest upload
  const cv = await getCvFile();
  if (!cv) return new Response("No CV uploaded yet.", { status: 404 });

  const download = request.nextUrl.searchParams.has("download");
  const name = cv.info.fileName.replace(/"/g, "");
  return new Response(new Uint8Array(cv.bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${name}"`,
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
