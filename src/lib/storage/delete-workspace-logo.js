import { DeleteObjectCommand } from "@aws-sdk/client-s3";

import { s3Client, STORAGE_BUCKET } from "./s3";

export async function deleteWorkspaceLogo(storageKey) {
  if (
    !storageKey ||
    typeof storageKey !== "string" ||
    !storageKey.startsWith("workspace-logos/")
  ) {
    throw new Error("Invalid workspace logo reference.");
  }

  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: storageKey,
    })
  );

  return { success: true };
}
