import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"
import { ChatSDKError } from "./errors";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const fetcher = async (url, token, useToken = false) => {
  try {

    if (!token && useToken) {
      throw new Error('Access Token or Project ID is missing');
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'accesstoken': `${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Error: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
};

export function getLocalStorage(key) {
  if (typeof window !== 'undefined') {
    return JSON.parse(localStorage.getItem(key) || '[]');
  }
  return [];
}

export function getCookie(name) {
  if (typeof document !== 'undefined') {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
  }
  return null;
}

export function setCookie(name, value, days = 7) {
  if (typeof document !== 'undefined') {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
    
    // Dispatch custom event for model changes
    if (name === 'chat-model') {
      window.dispatchEvent(new CustomEvent('modelChanged', { detail: value }));
    }
  }
}

export function sanitizeText(text) {
  return text.replace('<has_function_call>', '');
}

export function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function fetchWithErrorHandlers(
  input, //: RequestInfo | URL,
  init, //: RequestInit,
) {
  try {
    const response = await fetch(input, init);

    if (!response.ok) {
      try {
        const { code, cause } = await response.json();
        throw new ChatSDKError(code, cause);
      } catch (jsonError) {
        // If we can't parse the JSON or code is undefined, throw a generic error
        if (response.status === 404) {
          throw new ChatSDKError('not_found:api', `Resource not found: ${input}`);
        }
        throw new ChatSDKError(`bad_request:api`, `HTTP ${response.status}: ${response.statusText}`);
      }
    }

    return response;
  } catch (error) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new ChatSDKError('offline:chat');
    }

    throw error;
  }
}

export function convertToUIMessages(messages) {
  return messages.map((message) => {
    // If the message already has parts array (v5 format), just return it with required fields
    if (message.parts && Array.isArray(message.parts)) {
      return {
        id: message.id,
        role: message.role,
        parts: message.parts,
        metadata: message.metadata,
        createdAt: message.createdAt,
      };
    }

    // Legacy conversion for messages with content or attachments
    const parts = [];

    // Convert content to parts if it exists
    if (message.content) {
      if (typeof message.content === 'string') {
        parts.push({
          type: 'text',
          text: message.content,
        });
      } else if (Array.isArray(message.content)) {
        // If content is already an array of parts, use it
        parts.push(...message.content);
      }
    }

    // Convert attachments to file parts if they exist
    if (message.attachments && Array.isArray(message.attachments)) {
      const fileParts = message.attachments.map(attachment => ({
        type: 'file',
        url: attachment.url,
        filename: attachment.name,
        mediaType: attachment.contentType || attachment.type,
      }));
      parts.push(...fileParts);
    }

    return {
      id: message.id,
      role: message.role,
      parts: parts,
      metadata: message.metadata,
      createdAt: message.createdAt,
    };
  });
}

export function sanitizeResponseMessages(
  messages,
) {
  const toolResultIds = [];

  for (const message of messages) {
    if (message.role === 'tool') {
      for (const content of message.content) {
        if (content.type === 'tool-result') {
          toolResultIds.push(content.toolCallId);
        }
      }
    }
  }
  const messagesBySanitizedContent = messages.map((message) => {
    if (message.role !== 'assistant') return message;

    if (typeof message.content === 'string') return message;

    const sanitizedContent = message.content.filter((content) =>
      content.type === 'tool-call'
        ? toolResultIds.includes(content.toolCallId)
        : content.type === 'text'
          ? content.text.length > 0
          : true,
    );

    return {
      ...message,
      content: sanitizedContent,
    };
  });

  return messagesBySanitizedContent.filter(
    (message) => message.content.length > 0,
  );
}

export function sanitizeUIMessages(messages) {
  const messagesBySanitizedToolInvocations = messages.map((message) => {
    if (message.role !== 'assistant') return message;

    if (!message.toolInvocations) return message;

    const toolResultIds = [];

    for (const toolInvocation of message.toolInvocations) {
      if (toolInvocation.state === 'result') {
        toolResultIds.push(toolInvocation.toolCallId);
      }
    }

    const sanitizedToolInvocations = message.toolInvocations.filter(
      (toolInvocation) =>
        toolInvocation.state === 'result' ||
        toolResultIds.includes(toolInvocation.toolCallId),
    );

    return {
      ...message,
      toolInvocations: sanitizedToolInvocations,
    };
  });

  return messagesBySanitizedToolInvocations.filter(
    (message) =>
      message.content.length > 0 ||
      (message.toolInvocations && message.toolInvocations.length > 0),
  );
}

export function getMostRecentUserMessage(messages) {
  const userMessages = messages.filter((message) => message.role === 'user');
  return userMessages.at(-1);
}

export function getDocumentTimestampByIndex(
  documents,
  index,
) {
  if (!documents) return new Date();
  if (index > documents.length) return new Date();

  return documents[index].createdAt;
}

export function getMessageIdFromAnnotations(message) {
  if (!message.annotations) return message._id;

  const [annotation] = message.annotations;
  if (!annotation) return message._id;

  // @ts-expect-error messageIdFromServer is not defined in MessageAnnotation
  return annotation.messageIdFromServer;
}


