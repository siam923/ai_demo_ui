export const chatTypes = {
  PUBLIC: 'PUBLIC',
  PRIVATE: 'PRIVATE',
}

export const mockData = {
  "success": true,
  "docs": [
      {
          "_id": "68c183679b609b0ae122c7a7",
          "agent": "general",
          "companyId": "962e5384-89e7-41c3-ba6b-ad697a8d0e64",
          "id": "2f6e5c7f-b58c-410c-9049-c4b9162636ec",
          "__v": 0,
          "createdAt": "2025-09-10T13:55:51.234Z",
          "folderId": null,
          "isReadOnly": false,
          "title": "Create User API in NestJS",
          "type": "PUBLIC",
          "updatedAt": "2025-09-10T13:55:51.234Z",
          "userId": "6800dfafd0f8ec7048505884",
          "expiryDate": "1990-01-01T00:00:00:000"
      },
      {
          "_id": "68c180539b609b0ae122bbf0",
          "agent": "general",
          "companyId": "962e5384-89e7-41c3-ba6b-ad697a8d0e64",
          "id": "72c2c18b-464e-49bf-96b9-8c433c25ed6e",
          "__v": 0,
          "createdAt": "2025-09-10T13:42:43.938Z",
          "folderId": null,
          "isReadOnly": false,
          "title": "How to get JSON from a Swagger v3 URL",
          "type": "PUBLIC",
          "updatedAt": "2025-09-10T13:42:43.938Z",
          "userId": "68131fdcf77d3f0a6f6c809c",
          "expiryDate": "1990-01-01T00:00:00:000"
      },
      {
          "folderId": null,
          "_id": "68ba628c9b609b0ae1ce5550",
          "agent": "general",
          "companyId": "962e5384-89e7-41c3-ba6b-ad697a8d0e64",
          "id": "02f62d4c-3462-42a3-bd9d-47f23c0da033",
          "__v": 0,
          "createdAt": "2025-09-05T04:09:48.567Z",
          "isReadOnly": false,
          "title": "Calculate the sum of 54 and 32",
          "type": "PUBLIC",
          "updatedAt": "2025-09-05T04:50:00.748Z",
          "userId": "6800dfafd0f8ec7048505884",
          "expiryDate": "1990-01-01T00:00:00:000"
      },
      {
          "folderId": null,
          "_id": "68b6e6309b609b0ae152c810",
          "agent": "general",
          "companyId": "962e5384-89e7-41c3-ba6b-ad697a8d0e64",
          "id": "cb356b2c-db3d-4cfb-a5cb-6c736e6e25a8",
          "__v": 0,
          "createdAt": "2025-09-02T12:42:24.285Z",
          "isReadOnly": false,
          "title": "How to get remote origin URL in Git",
          "type": "PUBLIC",
          "updatedAt": "2025-09-05T04:06:57.091Z",
          "userId": "6826b5983c3057528ecfcebb",
          "expiryDate": "1990-01-01T00:00:00:000"
      },
      {
        "folderId": null,
        "_id": "686ff04a9b609b0ae141e83b",
        "agent": "general",
        "companyId": "962e5384-89e7-41c3-ba6b-ad697a8d0e64",
        "id": "cedad7fd-827a-441b-a121-bb1947b5ab15",
        "__v": 0,
        "createdAt": "2025-07-10T16:54:34.375Z",
        "isReadOnly": false,
        "title": "Playwright vs Selenium Side by Side Comparison",
        "type": "PUBLIC",
        "updatedAt": "2025-07-10T16:54:34.375Z",
        "userId": "6800dfafd0f8ec7048505884",
        "expiryDate": "1990-01-01T00:00:00:000"
    }
],
"totalDocs": 24,
"limit": 20,
"totalPages": 2,
"page": 1,
"pagingCounter": 1,
"hasPrevPage": false,
"hasNextPage": true,
"prevPage": null,
"nextPage": 2
}
     

const BASE_LIMIT = 20;

const clone = (value) => JSON.parse(JSON.stringify(value));

let mockHistoryStore = mockData?.docs ? mockData.docs.map((chat) => ({ ...chat })) : [];

const ensureArray = (value) => (Array.isArray(value) ? value : []);

const getNormalizedAgent = (agent) => {
  if (!agent) return null;
  if (typeof agent === "string") return agent;
  if (typeof agent === "object" && agent !== null) {
    return agent.slug || agent.id || agent.agent || null;
  }
  return null;
};

const filterHistory = ({ agent, search }) => {
  const normalizedAgent = getNormalizedAgent(agent);
  let filtered = ensureArray(mockHistoryStore).slice();

  if (normalizedAgent) {
    filtered = filtered.filter((chat) => chat.agent === normalizedAgent);
  }

  if (search) {
    const searchLower = search.toLowerCase();
    filtered = filtered.filter((chat) =>
      chat.title?.toLowerCase().includes(searchLower) ||
      chat.id?.toLowerCase().includes(searchLower)
    );
  }

  filtered.sort((a, b) => {
    const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return dateB - dateA;
  });

  return filtered;
};

const paginateHistory = ({ docs, limit = BASE_LIMIT, page = 1 }) => {
  const safeLimit = Math.max(1, limit);
  const safePage = Math.max(1, page);
  const totalDocs = docs.length;
  const totalPages = Math.max(1, Math.ceil(totalDocs / safeLimit));
  const startIndex = (safePage - 1) * safeLimit;
  const paginatedDocs = docs.slice(startIndex, startIndex + safeLimit).map(clone);

  return {
    success: true,
    docs: paginatedDocs,
    totalDocs,
    totalPages,
    page: safePage,
    limit: safeLimit,
    hasPrevPage: safePage > 1,
    hasNextPage: safePage < totalPages,
    prevPage: safePage > 1 ? safePage - 1 : null,
    nextPage: safePage < totalPages ? safePage + 1 : null,
  };
};

export const HistoryApi = {
  async getChatById({ id }) {
    const chat = mockHistoryStore.find((item) => item.id === id || item._id === id);

    if (!chat) {
      return { success: false, data: null };
    }

    return { success: true, data: clone(chat) };
  },

  async getChatByAgent({ agent, search, limit = BASE_LIMIT, page = 1 }) {
    const filtered = filterHistory({ agent, search });
    return paginateHistory({ docs: filtered, limit, page });
  },

  async deleteChat({ id }) {
    const existingLength = mockHistoryStore.length;
    mockHistoryStore = mockHistoryStore.filter((chat) => chat.id !== id);

    if (mockHistoryStore.length === existingLength) {
      throw new Error("Chat not found");
    }

    return { success: true };
  },

  async renameChat({ id, title }) {
    let found = false;
    mockHistoryStore = mockHistoryStore.map((chat) => {
      if (chat.id === id) {
        found = true;
        return {
          ...chat,
          title,
          updatedAt: new Date().toISOString(),
        };
      }
      return chat;
    });

    if (!found) {
      throw new Error("Chat not found");
    }

    return { success: true };
  },

  async reset({ data } = {}) {
    const nextDocs = data?.docs || mockData?.docs || [];
    mockHistoryStore = nextDocs.map((chat) => ({ ...chat }));
    return { success: true };
  },
};

export const __historyInternals = {
  get store() {
    return mockHistoryStore;
  },
  setStore(next) {
    mockHistoryStore = ensureArray(next).map((chat) => ({ ...chat }));
  },
};