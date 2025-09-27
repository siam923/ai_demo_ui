"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { PlusIcon, Loader2 } from "lucide-react";

import { SidebarUserNav } from "./sidebar-user-nav";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  useSidebar,
} from "@/components/ui/sidebar";
import { SidebarHistory } from "./sidebar-history";
import { TooltipWrapper } from "@/components/custom/ui/tooltip-wrapper";
import { Logo } from "@/components/custom/nav/logo";
import { useTransition } from "react";

export function AppSidebar({ user, token, agent }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const { setOpenMobile } = useSidebar();

  const handleNewChat = () => {
    setOpenMobile(false);
    const basePath = "/chat";
    const pathWithoutQuery = pathname?.split("?")[0];
    const targetPath = pathWithoutQuery === basePath ? `${basePath}?new=${Date.now()}` : basePath;
    startTransition(() => {
      router.push(targetPath);
    });
  };


  return (
    <Sidebar className="group-data-[side=left]:border-r-0">
      <SidebarHeader>
        <SidebarMenu>
          <div className="flex flex-row justify-between items-center">
            <Logo />

            <TooltipWrapper
              content="New Chat"
              align="end"
              contentClassName="bg-popover text-popover-foreground"
            >
              <Button
                variant="ghost"
                type="button"
                className="p-2 h-fit hover:bg-muted/50 transition-colors duration-200"
                onClick={handleNewChat}
                aria-label="New Chat"
                disabled={isPending}
              >
                {isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <PlusIcon className="w-5 h-5" />
                )}
              </Button>
            </TooltipWrapper>
          </div>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarHistory user={user} token={token} agent={agent} />
      </SidebarContent>

      <SidebarFooter>{user && <SidebarUserNav user={user} />}</SidebarFooter>
    </Sidebar>
  );
}
