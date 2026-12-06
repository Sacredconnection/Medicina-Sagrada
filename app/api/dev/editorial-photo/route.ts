import { stat } from "node:fs/promises";
import path from "node:path";
import { getPhoto } from "@/lib/editorial-photo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const keys = new URL(request.url).searchParams.getAll("key");
  if (!keys.length || keys.length > 2 || keys.some(key => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key))) {
    return new Response(null, { status: 400 });
  }
  const photo = await getPhoto(keys);
  if (photo) {
    const file = await stat(path.join(process.cwd(), "public", photo.src));
    photo.src += `?v=${file.mtimeMs}-${file.size}`;
  }
  return Response.json(photo, { headers: { "Cache-Control": "no-store" } });
}
