import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { read } from "../../../lib/service";
import { local, limit } from "../../../lib/db";
import sharp from "sharp";
import fs from "node:fs/promises";
export async function POST(req: Request) {
  try {
    if (
      new URL(req.headers.get("origin") || "").host !== req.headers.get("host")
    )
      throw Error();
    const { me } = await read();
    if (!me || me.role === "blocked") throw Error();
    await limit(me.id);
    const n = Number(req.headers.get("content-length"));
    if (!n || n > 5242880) throw Error();
    const pic = sharp(Buffer.from(await req.arrayBuffer()), {
      limitInputPixels: 30000000,
    });
    if (!["jpeg", "png", "webp"].includes((await pic.metadata()).format || ""))
      throw Error();
    const body = await pic
        .rotate()
        .resize({
          width: 1600,
          height: 1600,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp()
        .toBuffer(),
      key = crypto.randomUUID() + ".webp";
    if (local) {
      await fs.mkdir("public/uploads", { recursive: true });
      await fs.writeFile("public/uploads/" + key, body);
      return Response.json("/uploads/" + key);
    }
    const env = process.env;
    const s3 = new S3Client({
      region: "auto",
      endpoint: env.R2_ENDPOINT,
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID!,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
      },
    });
    await s3.send(
      new PutObjectCommand({
        Bucket: env.R2_BUCKET,
        Key: key,
        Body: body,
        ContentType: "image/webp",
      }),
    );
    return Response.json(env.R2_PUBLIC_URL + "/" + key);
  } catch {
    return new Response("Sprawdź plik, sesję i konfigurację R2.", {
      status: 400,
    });
  }
}
