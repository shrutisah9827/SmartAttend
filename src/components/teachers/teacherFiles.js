export function readTeacherFile(file, maxBytes = 2 * 1024 * 1024) {
  if (!file) return Promise.resolve(null);
  if (file.size > maxBytes) {
    return Promise.reject(
      new Error(
        `File must be ${Math.round(maxBytes / 1024 / 1024)}MB or smaller.`,
      ),
    );
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: String(reader.result),
      });
    reader.onerror = () => reject(new Error("Unable to read this file."));
    reader.readAsDataURL(file);
  });
}
