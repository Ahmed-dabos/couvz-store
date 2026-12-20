import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

async function verifySignature(
  rawBody: string,
  signature: string
): Promise<boolean> {
  const secret = process.env.REVALIDATE_WEBHOOK_SECRET;
  if (!secret) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody));
  const expected = `sha256=${Buffer.from(mac).toString("hex")}`;

  // Timing-safe comparison
  if (expected.length !== signature.length) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return crypto.subtle !== undefined && a.length === b.length
    ? !Buffer.compare(a, b)
    : false;
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = (await headers()).get("x-webhook-signature");

    if (!(signature && (await verifySignature(rawBody, signature)))) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = JSON.parse(rawBody);
    const { record, table } = body;

    if (!record) {
      return NextResponse.json(
        { error: "Invalid payload structure" },
        { status: 400 }
      );
    }

    if (table === "products") {
      revalidatePath("/", "layout");
    }

    if (table === "product_variants") {
      revalidatePath("/", "layout");
      revalidatePath("/collections", "layout");
    }

    if (table === "pages") {
      const { slug } = record;
      updateTag("static-pages");
      revalidatePath(`/${slug}`, "layout");
    }

    revalidatePath("/", "layout");

    return NextResponse.json(
      { success: true, revalidated: table },
      { status: 200 }
    );
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
