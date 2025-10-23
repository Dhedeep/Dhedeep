import { NextRequest } from "next/server";
import sharp from "sharp";
import path from "path";
import { promises as fs } from "fs";

export const runtime = "nodejs";

function bufferToArrayBuffer(buffer: Buffer): ArrayBuffer {
  const ab = new ArrayBuffer(buffer.length);
  const view = new Uint8Array(ab);
  view.set(buffer);
  return ab;
}

async function readFileFromRequest(formData: FormData, key: string): Promise<Buffer | null> {
  const file = formData.get(key);
  if (!file || typeof file === "string") return null;
  const arrayBuffer = await (file as File).arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const personBuffer = await readFileFromRequest(formData, "person");
    if (!personBuffer) {
      return new Response("Missing person image", { status: 400 });
    }

    let garmentBuffer = await readFileFromRequest(formData, "garment");
    const garmentUrl = formData.get("garmentUrl");
    if (!garmentBuffer && typeof garmentUrl === "string" && garmentUrl.startsWith("/")) {
      // Read from public directory when a sample is chosen
      const publicPath = path.join(process.cwd(), "public", garmentUrl.replace(/^\//, ""));
      try {
        garmentBuffer = await fs.readFile(publicPath);
      } catch {
        // ignore, handled below
      }
    }

    // Fallback: if no garment provided, just return the person image
    if (!garmentBuffer) {
      return new Response(bufferToArrayBuffer(personBuffer), {
        headers: { "Content-Type": "image/png" },
      });
    }

    // Compose: simple center-top overlay with relative sizing
    const person = sharp(personBuffer).resize({ width: 1024, withoutEnlargement: true });
    const personMeta = await person.metadata();
    const baseWidth = personMeta.width ?? 1024;
    const baseHeight = personMeta.height ?? 1024;

    // Scale garment to ~70% width of person and keep aspect
    const garmentWidth = Math.round(baseWidth * 0.7);
    const garmentImage = await sharp(garmentBuffer)
      .resize({ width: garmentWidth, withoutEnlargement: true })
      .toBuffer();

    // Position garment roughly at upper third
    const top = Math.max(0, Math.round(baseHeight * 0.25));
    const left = Math.round((baseWidth - garmentWidth) / 2);

    const composed = await person
      .composite([
        {
          input: garmentImage,
          top,
          left,
        },
      ])
      .png()
      .toBuffer();

    return new Response(bufferToArrayBuffer(composed), {
      headers: { "Content-Type": "image/png" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(message, { status: 500 });
  }
}

 
