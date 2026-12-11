export const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_FILE_TYPES = {
  "application/pdf": [".pdf"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
  "text/csv": [".csv"],
  "text/plain": [".txt"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
};

export function validateFile(file) {
  if (!file) {
    return { valid: false, message: "Please select a file." };
  }

  if (file.size === 0) {
    return { valid: false, message: "Empty files cannot be uploaded." };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      message: "File size cannot exceed 15 MB.",
    };
  }

  const allowedExtensions = ALLOWED_FILE_TYPES[file.type];

  if (!allowedExtensions) {
    return {
      valid: false,
      message: "This file type is not supported.",
    };
  }

  const fileName = file.name.toLowerCase();

  const hasValidExtension = allowedExtensions.some((extension) =>
    fileName.endsWith(extension)
  );

  if (!hasValidExtension) {
    return {
      valid: false,
      message: "File extension does not match its file type.",
    };
  }

  return { valid: true, message: "" };
}
