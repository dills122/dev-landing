import type { APIRoute, InferGetStaticPropsType } from "astro";
import { getCollection } from "astro:content";
import { resolve } from "node:path";
import sharp from "sharp";
import { SITE, socialImage } from "../../lib/seo";

export async function getStaticPaths() {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  return posts.map(({ id, data }) => ({
    params: { slug: id },
    props: { title: data.title, date: data.pubDate.toISOString().slice(0, 10) },
  }));
}

// Keep Pango independent of fonts installed on the build host.
process.env.FONTCONFIG_FILE = resolve("src/assets/card-font/fonts.conf");

const background =
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><pattern id="grid" width="160" height="120" patternUnits="userSpaceOnUse"><path d="M160 0H0V120" fill="none" stroke="#f2f0e9" opacity=".18"/></pattern></defs>
  <rect width="1200" height="630" fill="#0b0d0e"/><rect width="1200" height="630" fill="url(#grid)"/>
  <path d="M80 475h228" stroke="#b8ff6a" stroke-width="8" stroke-linecap="round"/>
</svg>`);

function lettering(value: string, size: number, color: string) {
  const escaped = value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  return sharp({
    text: {
      text: `<span foreground="${color}">${escaped}</span>`,
      font: `Liberation Sans Bold ${size}`,
      fontfile: resolve("src/assets/card-font/LiberationSans-Bold.ttf"),
      width: 1040,
      wrap: "word-char",
      rgba: true,
    },
  });
}

export const GET: APIRoute<
  InferGetStaticPropsType<typeof getStaticPaths>
> = async ({ props }) => {
  const title = await lettering(props.title, 86, "#f2f0e9")
    .resize({
      width: 1040,
      height: 300,
      fit: "inside",
      withoutEnlargement: true,
    })
    .png()
    .toBuffer({ resolveWithObject: true });
  const author = await lettering(SITE.author, 32, "#b8ff6a").png().toBuffer();
  const date = await lettering(props.date, 30, "#b8b2a7").png().toBuffer();
  const card = await sharp(background)
    .composite([
      { input: author, left: 80, top: 64 },
      {
        input: title.data,
        left: 80,
        top: Math.round((socialImage.height - title.info.height) / 2) - 20,
      },
      { input: date, left: 80, top: 508 },
    ])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(card), {
    headers: { "Content-Type": "image/png" },
  });
};
