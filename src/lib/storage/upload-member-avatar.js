import { randomUUID } from "node:crypto";
import path from "node:path";

import { PutObjectCommand } from "@aws-sdk/client-s3";

import { s3Client, STORAGE_BUCKET } from "./s3";

const ALLOWED_AVATAR_TYPES = {
  "image/png": ".png",
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": ".webp",
};

const MAX_AVATAR_SIZE = 2 * 1024 * 1024; // 2 MB

export async function uploadMemberAvatar(file, userId) {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new Error("Please select a profile picture.");
  }

  if (file.size === 0) {
    throw new Error("The selected file is empty.");
  }

  if (file.size > MAX_AVATAR_SIZE) {
    throw new Error("Profile picture cannot exceed 2 MB.");
  }

  const allowedExtensions = ALLOWED_AVATAR_TYPES[file.type];

  if (!allowedExtensions) {
    throw new Error("Only PNG, JPG and WEBP images are allowed.");
  }

  const extension = path.extname(file.name).toLowerCase();

  const validExtensions = Array.isArray(allowedExtensions)
    ? allowedExtensions
    : [allowedExtensions];

  if (!validExtensions.includes(extension)) {
    throw new Error("File extension does not match its image type.");
  }

  const storageKey = `member-avatars/${userId}/${randomUUID()}${extension}`;

  const buffer = Buffer.from(await file.arrayBuffer());

  await s3Client.send(
    new PutObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: storageKey,
      Body: buffer,
      ContentType: file.type,
      ContentLength: file.size,
    })
  );

  return {
    storageKey,
    originalName: file.name,
    mimeType: file.type,
    size: file.size,
  };
}
