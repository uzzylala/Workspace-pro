import { DeleteObjectCommand } from "@aws-sdk/client-s3";

import { s3Client, STORAGE_BUCKET } from "./s3";

export async function deleteFile(storageKey) {
  if (!storageKey || typeof storageKey !== "string") {
    throw new Error("Invalid file reference.");
  }

  if (!storageKey.startsWith("task-attachments/")) {
    throw new Error("Invalid storage location.");
  }

  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: storageKey,
    })
  );

  return { success: true };
}
