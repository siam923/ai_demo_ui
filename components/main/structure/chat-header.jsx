"use client";

import { useRouter } from "next/navigation";
import { memo } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { ModeToggle } from "../mode-toggle";
import { UserNav } from "@/components/custom/nav/user-nav";
import { TooltipWrapper } from "@/components/custom/ui/tooltip-wrapper";

function PureChatHeader({
  session,
  agent,
  chatId,
}) {
  const router = useRouter();

  const handleNewChat = () => {
    router.push("/chat?new=mock");
  };

  return (
    <header className="sticky top-0 z-10 flex items-center gap-3 bg-background/95 px-3 py-2 backdrop-blur">
      <TooltipWrapper content="New chat">
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl"
          onClick={handleNewChat}
        >
          <PlusIcon className="h-4 w-4" />
        </Button>
      </TooltipWrapper>

      {agent && (
        <div className="hidden items-center gap-2 md:flex">
          <div className={`flex h-7 w-7 items-center justify-center rounded-full ${agent.color}`}>
            <span className="text-xs">{agent.icon}</span>
          </div>
          <span className="text-sm font-medium text-muted-foreground">
            {agent.name}
          </span>
        </div>
      )}

      <div className="ml-auto flex items-center gap-2">
        <ModeToggle />
        <UserNav user={session?.user} />
      </div>
    </header>
  );
}

export const ChatHeader = memo(PureChatHeader, (prevProps, nextProps) => {
  return (
    prevProps.session?.user?.id === nextProps.session?.user?.id &&
    prevProps.chatId === nextProps.chatId &&
    prevProps.agent?.slug === nextProps.agent?.slug
  );
});
