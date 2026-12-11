import { randomUUID } from "node:crypto";
import path from "node:path";

import {
  PutObjectCommand,
} from "@aws-sdk/client-s3";

import { s3Client, STORAGE_BUCKET } from "./s3";
import { validateFile } from "./file-validation";

export async function uploadFile(file) {
  const validation = validateFile(file);

  if (!validation.valid) {
    throw new Error(validation.message);
  }

  const extension = path.extname(file.name).toLowerCase();
  const storageKey = `task-attachments/${randomUUID()}${extension}`;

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
