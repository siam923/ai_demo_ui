// api/storage/files-api.js

const mockFileStore = new Map();

function createMockFileResponse({ fileName, file, id }) {
  const extension = fileName?.split(".").pop() || "bin";
  const mediaType = file?.type || `application/${extension}`;
  const size = file?.size ?? 0;
  const url = file instanceof File ? URL.createObjectURL(file) : `mock://${id}`;

  return {
    _id: id,
    fileId: id,
    fileName: fileName || file?.name || `upload-${id}.${extension}`,
    fileUrl: url,
    fileType: extension,
    platform: "mock",
    s3Key: `mock/${id}`,
    purpose: "attachment",
    fileSize: size,
  };
}

export const FilesApi = {
  async uploadFileS3({ fileName, file }) {
    const id = `mock-file-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

    const response = createMockFileResponse({ fileName, file, id });

    mockFileStore.set(id, {
      ...response,
      objectUrl: response.fileUrl,
    });

    await new Promise((resolve) => setTimeout(resolve, 180));

    return response;
  },

  async delete({ id }) {
    if (!id) return;
    const existing = mockFileStore.get(id);
    if (existing?.objectUrl && existing.objectUrl.startsWith("blob:")) {
      URL.revokeObjectURL(existing.objectUrl);
    }
    mockFileStore.delete(id);
    await new Promise((resolve) => setTimeout(resolve, 80));
    return { success: true };
  },
};

