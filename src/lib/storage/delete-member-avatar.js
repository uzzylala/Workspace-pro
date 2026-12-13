import { DeleteObjectCommand } from "@aws-sdk/client-s3";

import { s3Client, STORAGE_BUCKET } from "./s3";

export async function deleteMemberAvatar(storageKey, userId) {
  if (!storageKey) return;

  const allowedPrefix = `member-avatars/${userId}/`;

  if (!storageKey.startsWith(allowedPrefix)) {
    throw new Error("Invalid member avatar storage key.");
  }

  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: storageKey,
    })
  );
}
