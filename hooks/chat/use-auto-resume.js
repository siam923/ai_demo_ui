'use client';

import { useEffect } from 'react';

// export interface UseAutoResumeParams {
//   autoResume: boolean;
//   initialMessages: UIMessage[];
//   resumeStream: UseChatHelpers['resumeStream'];
//   data: UseChatHelpers['data'];
//   setMessages: UseChatHelpers['setMessages'];
// }

export function useAutoResume({
  autoResume,
  initialMessages,
  resumeStream,
  messages,
  setMessages,
}) {
  useEffect(() => {
    if (!autoResume) return;

    const mostRecentMessage = initialMessages.at(-1);

    if (mostRecentMessage?.role === 'user') {
      resumeStream();
    }

    // we intentionally run this once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
