import { cookies } from "next/headers";

import { convertToUIMessages } from "@/lib/utils";
import { HistoryApi } from "@/api/history/history.api";
import { MessagesApi } from "@/api/history/messages.api";
import { Chat } from "@/components/main/chat";
import { DataStreamHandler } from "@/components/main/data-stream-handler";
import { getDefaultAgent } from "@/lib/ai/general-agent";
import { getDemoSession } from "@/lib/mock/mock-session";

export default async function Page(props) {
  const params = props.params;
  const { id } = params;
  const [session, cookieStore] = await Promise.all([getDemoSession(), cookies()]);
  const chatModelFromCookie = cookieStore.get("chat-model")?.value;

  const agent = getDefaultAgent();

  const fallbackChat = (baseChat) => ({
    id,
    title: baseChat?.title || "Untitled Chat",
    visibility: baseChat?.visibility || baseChat?.type || "PUBLIC",
    isReadOnly: baseChat?.isReadOnly ?? false,
    createdAt: baseChat?.createdAt || new Date().toISOString(),
    updatedAt: baseChat?.updatedAt || new Date().toISOString(),
    ...baseChat,
    // Ensure the id we navigate with matches the route param
    _id: baseChat?._id || id,
  });

  const chatResponse = await HistoryApi.getChatById({ id });
  const chat = fallbackChat(chatResponse?.data);

  const messagesResponse = await MessagesApi.getMessagesByChat({ chatId: id });
  const messagesFromDb = Array.isArray(messagesResponse?.messages)
    ? messagesResponse.messages
    : [];

  const selectedModelId = agent.supported_models.includes(chatModelFromCookie)
    ? chatModelFromCookie
    : agent.default_model;

  const apiEndpoint = `/${agent.api_endpoint}`;

  return (
    <div className="flex flex-1 flex-col">
      <Chat
        id={chat.id}
        initialMessages={convertToUIMessages(messagesFromDb)}
        initialChatModel={selectedModelId}
        apiEndpoint={apiEndpoint}
        session={session}
        agent={agent}
        visibilityType={chat.visibility || chat.type || "PUBLIC"}
        isReadOnly={chat.isReadOnly || false}
        isReadonly={chat.isReadOnly || false}
      />
      <DataStreamHandler />
    </div>
  );
}

