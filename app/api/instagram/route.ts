import { unstable_cache } from "next/cache";

export const dynamic = "force-dynamic";

type PublicMedia = {
  shortcode?: string;
  is_video?: boolean;
  display_url?: string;
  taken_at_timestamp?: number;
  edge_media_to_caption?: { edges?: { node?: { text?: string } }[] };
};

const getPosts = unstable_cache(async () => {
  const response = await fetch("https://www.instagram.com/medicinasagradabr/embed/", {
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error("Perfil indisponível");
  const html = await response.text();
  // The public profile embed includes a JSON-encoded string containing its media.
  for (const [literal] of html.matchAll(/"(?:[^"\\]|\\.)*"/g)) {
    if (!literal.includes("graphql_media") || !literal.includes("shortcode_media")) continue;
    const profile = JSON.parse(JSON.parse(literal)).context;
    if (profile?.username !== "medicinasagradabr" || !Array.isArray(profile.graphql_media)) continue;
    const media: PublicMedia[] = profile.graphql_media.map((item: { shortcode_media?: PublicMedia }) => item.shortcode_media);
    const posts = media.filter(post => post && /^[\w-]+$/.test(post.shortcode ?? "") &&
      /^https:\/\/(?:[\w-]+\.)+(?:cdninstagram\.com|fbcdn\.net)\//i.test(post.display_url ?? ""))
      .sort((a, b) => (b.taken_at_timestamp ?? 0) - (a.taken_at_timestamp ?? 0))
      .slice(0, 6).map(post => ({
        id: post.shortcode,
        format: post.is_video ? "reel" : "p",
        title: post.edge_media_to_caption?.edges?.[0]?.node?.text?.trim().split("\n")[0]?.slice(0, 160) || "Publicação da Medicina Sagrada",
        cover: post.display_url,
      }));
    if (posts.length) return posts;
  }
  throw new Error("Feed público indisponível");
}, ["medicinasagradabr-public-feed-v1"], { revalidate: 60 });

export async function GET() {
  try {
    return Response.json(await getPosts(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Feed temporariamente indisponível" }, { status: 503 });
  }
}
