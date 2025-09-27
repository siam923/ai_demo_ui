import { cookies } from "next/headers";

import { generateUUID } from "@/lib/utils";
import { Chat } from "@/components/main/chat";
import { DataStreamHandler } from "@/components/main/data-stream-handler";
import { getDefaultAgent } from "@/lib/ai/general-agent";
import { getDemoSession } from "@/lib/mock/mock-session";

export default async function Page() {
  const [session, cookieStore] = await Promise.all([getDemoSession(), cookies()]);
  const agent = getDefaultAgent();
  const chatId = generateUUID();
  const chatModelFromCookie = cookieStore.get("chat-model")?.value;

  const selectedModelId = agent.supported_models.includes(chatModelFromCookie)
    ? chatModelFromCookie
    : agent.default_model;

  const apiEndpoint = `/${agent.api_endpoint}`;

  return (
    <div className="flex flex-1 flex-col">
      <Chat
        key={chatId}
        id={chatId}
        initialChatModel={selectedModelId}
        initialMessages={[]}
        apiEndpoint={apiEndpoint}
        session={session}
        agent={agent}
        visibilityType="PUBLIC"
        isReadOnly={false}
      />
      <DataStreamHandler />
    </div>
  );
}
