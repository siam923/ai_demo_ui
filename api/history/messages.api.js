import { HistoryApi } from "./history.api";

const clone = (value) => JSON.parse(JSON.stringify(value));

const DEFAULT_MESSAGES = {
	"chat": {
		"folderId": null,
		"_id": "68b6adb49b609b0ae13e738a",
		"agent": "general",
		"companyId": "962e5384-89e7-41c3-ba6b-ad697a8d0e64",
		"id": "97a53fbf-a7bf-42a4-b3d3-bd5ce4aeec8e",
		"__v": 0,
		"createdAt": "2025-09-02T08:41:23.739Z",
		"isReadOnly": false,
		"title": "Greeting",
		"type": "PUBLIC",
		"updatedAt": "2025-09-02T14:22:40.351Z",
		"userId": "6826b5983c3057528ecfcebb",
		"expiryDate": "1990-01-01T00:00:00:000"
	},
	"messages": [
		{
			"_id": "68b6b02d0d9238c274e482d4",
			"id": "206687d3-b29b-47f1-b340-f91d671eede1",
			"chatId": "97a53fbf-a7bf-42a4-b3d3-bd5ce4aeec8e",
			"role": "user",
			"parts": [
				{
					"type": "text",
					"text": "hi"
				}
			],
			"attachments": [],
			"metadata": {
				"user": "6826b5983c3057528ecfcebb"
			},
			"createdAt": "2025-09-02T08:51:57.014Z",
			"updatedAt": "2025-09-02T08:51:57.014Z",
			"__v": 0,
			"expiryDate": "1990-01-01T00:00:00:000"
		},
		{
			"_id": "68b6b0340d9238c274e482d7",
			"id": "68a80b8f-3f0a-49a3-a207-9d35d5fec5bb",
			"chatId": "97a53fbf-a7bf-42a4-b3d3-bd5ce4aeec8e",
			"role": "assistant",
			"parts": [
				{
					"type": "step-start"
				},
				{
					"type": "reasoning",
					"text": "",
					"state": "done"
				},
				{
					"type": "text",
					"text": "Hi S. Chowdhury! How can I help today? \nIf you prefer a different name, just tell me.",
					"state": "done"
				}
			],
			"attachments": [],
			"metadata": {
				"user": "6826b5983c3057528ecfcebb",
				"modelId": "gpt-5-2025-08-07",
				"finishReason": "stop",
				"timestamp": "2025-09-02T08:52:04.527Z"
			},
			"createdAt": "2025-09-02T08:52:04.528Z",
			"updatedAt": "2025-09-02T08:52:04.528Z",
			"__v": 0,
			"expiryDate": "1990-01-01T00:00:00:000"
		},
		{
			"_id": "68b6b08f87a886bb6de9d7ca",
			"id": "9d43a99a-a98f-4dee-a376-1589066058c1",
			"chatId": "97a53fbf-a7bf-42a4-b3d3-bd5ce4aeec8e",
			"role": "user",
			"parts": [
				{
					"type": "text",
					"text": "great"
				}
			],
			"attachments": [],
			"metadata": {
				"user": "6826b5983c3057528ecfcebb"
			},
			"createdAt": "2025-09-02T08:53:35.343Z",
			"updatedAt": "2025-09-02T08:53:35.343Z",
			"__v": 0,
			"expiryDate": "1990-01-01T00:00:00:000"
		},
		{
			"_id": "68b6b09487a886bb6de9d7cd",
			"id": "9345df19-dc51-4a4b-9dac-48db5247cf0c",
			"chatId": "97a53fbf-a7bf-42a4-b3d3-bd5ce4aeec8e",
			"role": "assistant",
			"parts": [
				{
					"type": "step-start"
				},
				{
					"type": "reasoning",
					"text": "",
					"state": "done"
				},
				{
					"type": "text",
					"text": "Awesome! What would you like to tackle today, S. Chowdhury?\n\n- Draft an email or doc\n- Summarize or explain something\n- Plan a trip or schedule\n- Debug code or analyze data\n- Get quick recommendations (books, apps, gear)\n\nTell me a bit, and I’ll jump right in.",
					"state": "done"
				}
			],
			"attachments": [],
			"metadata": {
				"user": "6826b5983c3057528ecfcebb",
				"modelId": "gpt-5-2025-08-07",
				"finishReason": "stop",
				"timestamp": "2025-09-02T08:53:40.551Z"
			},
			"createdAt": "2025-09-02T08:53:40.552Z",
			"updatedAt": "2025-09-02T08:53:40.552Z",
			"__v": 0,
			"expiryDate": "1990-01-01T00:00:00:000"
		}
	]
};

let defaultChatTemplate = DEFAULT_MESSAGES.chat ? clone(DEFAULT_MESSAGES.chat) : null;
let defaultMessagesTemplate = (DEFAULT_MESSAGES.messages || []).map((message) => clone(message));

let mockMessagesStore = {};

const createMessageInstance = (template, index, chatId) => {
  const message = clone(template);
  message.chatId = chatId;

  const templateChatId = defaultChatTemplate?.id;
  if (!message.id) {
    message.id = `mock-msg-${chatId}-${index + 1}`;
  } else if (chatId && templateChatId && chatId !== templateChatId) {
    message.id = `${message.id}-${chatId}`;
  }

  if (Array.isArray(message.parts)) {
    message.parts = message.parts.map((part) => ({ ...part }));
  }

  if (Array.isArray(message.attachments)) {
    message.attachments = message.attachments.map((attachment) => ({ ...attachment }));
  }

  if (message.metadata && typeof message.metadata === "object") {
    message.metadata = { ...message.metadata };
  }

  return message;
};

const getOrCreateMessagesStoreForChat = (chatId) => {
  if (!chatId) {
    return [];
  }

  if (!mockMessagesStore[chatId]) {
    mockMessagesStore[chatId] = defaultMessagesTemplate.map((template, index) =>
      createMessageInstance(template, index, chatId)
    );
  }

  return mockMessagesStore[chatId];
};

const getMessagesForChat = (chatId) =>
  getOrCreateMessagesStoreForChat(chatId).map((message) => clone(message));

const flattenMessages = () => {
  if (!Object.keys(mockMessagesStore).length && defaultChatTemplate?.id) {
    getOrCreateMessagesStoreForChat(defaultChatTemplate.id);
  }

  return Object.keys(mockMessagesStore).flatMap((chatId) =>
    getOrCreateMessagesStoreForChat(chatId).map((message) => clone(message))
  );
};

export const MessagesApi = {
  async getMessagesByChat({ chatId }) {
    const chatResponse = await HistoryApi.getChatById({ id: chatId });
    const chatMeta = chatResponse?.data
      ? clone(chatResponse.data)
      : defaultChatTemplate
      ? { ...clone(defaultChatTemplate), id: chatId }
      : { id: chatId };

    const messages = getMessagesForChat(chatId);

    return { success: true, chat: chatMeta, messages };
  },

  async getMessageById({ messageId }) {
    const match = flattenMessages().find((message) => message.id === messageId);
    if (!match) {
      return { success: false, message: null };
    }
    return { success: true, message: match };
  },

  async deleteMessagesByChatIdAfterTimestamp({ chatId, timestamp }) {
    const cutoff = new Date(timestamp).getTime();
    if (Number.isNaN(cutoff)) {
      throw new Error("Invalid timestamp");
    }

    const existing = getOrCreateMessagesStoreForChat(chatId);
    mockMessagesStore[chatId] = existing.filter((message) => {
      const createdAt = new Date(message.createdAt || 0).getTime();
      return createdAt <= cutoff;
    });

    return { success: true };
  },

  async reset({ data } = {}) {
    const template = data?.messages ? data : DEFAULT_MESSAGES;
    defaultChatTemplate = template.chat ? clone(template.chat) : null;
    defaultMessagesTemplate = (template.messages || []).map((message) => clone(message));
    mockMessagesStore = {};
    return { success: true };
  },
};

export const __messagesInternals = {
  get store() {
    return mockMessagesStore;
  },
  setStore(next) {
    mockMessagesStore = Object.entries(next || {}).reduce((acc, [chatId, messages]) => {
      acc[chatId] = (messages || []).map((message) => {
        const copy = clone(message);
        copy.chatId = chatId;
        return copy;
      });
      return acc;
    }, {});
  },
  setTemplate(nextTemplate) {
    if (!nextTemplate) {
      defaultChatTemplate = DEFAULT_MESSAGES.chat ? clone(DEFAULT_MESSAGES.chat) : null;
      defaultMessagesTemplate = (DEFAULT_MESSAGES.messages || []).map((message) => clone(message));
      mockMessagesStore = {};
      return;
    }

    defaultChatTemplate = nextTemplate.chat ? clone(nextTemplate.chat) : null;
    defaultMessagesTemplate = (nextTemplate.messages || []).map((message) => clone(message));
    mockMessagesStore = {};
  },
};
