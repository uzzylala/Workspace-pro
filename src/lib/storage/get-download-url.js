import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { s3Client, STORAGE_BUCKET } from "./s3";

export async function getDownloadUrl(storageKey) {
  if (!storageKey || typeof storageKey !== "string") {
    throw new Error("Invalid file reference.");
  }

  const command = new GetObjectCommand({
    Bucket: STORAGE_BUCKET,
    Key: storageKey,
  });

  return getSignedUrl(s3Client, command, {
    expiresIn: 300,
  });
}
