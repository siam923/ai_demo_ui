import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/main/structure/app-sidebar";
import { DataStreamProvider } from "@/components/providers/data-stream-provider";
import { getDefaultAgent } from "@/lib/ai/general-agent";
import { getDemoSession } from "@/lib/mock/mock-session";

export default async function ChatLayout({ children }) {
  const session = getDemoSession();
  const agent = getDefaultAgent();

  return (
    <SidebarProvider>
      <DataStreamProvider>
        <div className="flex min-h-screen w-full flex-col">
          <div className="flex flex-1 overflow-hidden">
            <AppSidebar
              user={session?.user}
              token={session?.accessToken}
              agent={agent.slug}
            />
            <main className="flex-1 overflow-y-auto">{children}</main>
          </div>
        </div>
      </DataStreamProvider>
    </SidebarProvider>
  );
}

