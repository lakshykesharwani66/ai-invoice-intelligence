import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

function getClient() {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
    }
  });
}

export async function uploadPdf(buffer, key) {
  if (!process.env.R2_BUCKET) {
    throw new Error("R2 is not configured");
  }

  const client = getClient();
  await client.send(new PutObjectCommand({
    Bucket: process.env.R2_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: "application/pdf"
  }));

  return `${process.env.R2_PUBLIC_BASE_URL}/${key}`;
}
