import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
const photoDirectory = "assets/produtos/editorial";

export async function getPhoto(slugs: string[]) {
  const directory = path.join(process.cwd(), "public", photoDirectory);
  const files = await readdir(directory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const names = new Set(files.filter(file => file.isFile()).map(file => file.name));
  const filename = slugs.filter(slug => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
    .flatMap(slug => ["webp", "jpg", "jpeg", "png"].map(ext => `${slug}.${ext}`))
    .find(name => names.has(name));
  if (!filename) return null;
  const altName = `${path.parse(filename).name}.txt`;
  const alt = names.has(altName)
    ? await readFile(path.join(directory, altName), "utf8") : "";
  return { src: `/${photoDirectory}/${filename}`, alt: alt.trim() };
}

