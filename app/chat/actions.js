'use server';

import { MessagesApi } from '@/api/history/messages.api';
import { cookies } from 'next/headers';
import { getDemoSession } from "@/lib/mock/mock-session";

export async function setContext({accessToken, projectId}) {
  const cookieStore = await cookies();
  cookieStore.set('accessToken', accessToken);
  cookieStore.set('projectId', projectId);
}


export async function saveModelId(model) {
  const cookieStore = await cookies();
  cookieStore.set('model-id', model);
}



export async function deleteTrailingMessages({ id }) {
  const session = getDemoSession();
  const accessToken = session?.accessToken;
  // console.log("mssgid", id)
  const message = await MessagesApi.getMessageById({ messageId: id, token: accessToken });
  console.log("asmessage", message);
  if (!message) {
    return;
  }
  
  await MessagesApi.deleteMessagesByChatIdAfterTimestamp({
    chatId: message.chatId,
    timestamp: message.createdAt,
    token: accessToken,
  });
}

