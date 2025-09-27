// api/history/document.api.js

const mockDocuments = new Map([
  [
    "mock-document-1",
    {
      id: "mock-document-1",
      title: "Blueprint Overview",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      content: {
        summary: "Mock document representing a generated campaign artifact.",
        sections: [
          {
            heading: "Audience",
            body: "High-intent shoppers aggregated from connected data sources.",
          },
        ],
      },
    },
  ],
]);

export const DocumentApi = {
  async getAll({ params } = {}) {
    const docs = Array.from(mockDocuments.values());
    if (params?.id) {
      return { docs: docs.filter((doc) => doc.id === params.id) };
    }
    return { docs };
  },

  async updateById({ id, data }) {
    if (!id) {
      throw new Error("Document id is required");
    }

    const existing = mockDocuments.get(id) || { id, createdAt: new Date().toISOString() };
    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    mockDocuments.set(id, updated);
    await new Promise((resolve) => setTimeout(resolve, 120));
    return updated;
  },
};
