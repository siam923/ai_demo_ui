"use client";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { SidebarClose } from "lucide-react";
import { TooltipWrapper } from "@/components/custom/ui/tooltip-wrapper";

export function SidebarToggle({ className }) {
  const { toggleSidebar } = useSidebar();

  return (
    <TooltipWrapper content="Toggle Sidebar" align="start">
      <Button
        data-testid="sidebar-toggle-button"
        onClick={toggleSidebar}
        variant="outline"
        className="md:px-2 md:h-fit"
      >
        <SidebarClose size={16} />
      </Button>
    </TooltipWrapper>
  );
}
