'use client';

import Link from 'next/link';
import { memo, useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';


import {
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { EditIcon, MoreHorizontalIcon, TrashIcon } from 'lucide-react';
import { InlineEditMinimal } from '@/components/custom/ui/inline-edit-minimal';
import { ActionDropdown } from '@/components/custom/ui/dropdown-wrapper';
import { cn } from '@/lib/utils';


const PureChatItem = ({ chat, isActive, onDelete, onRename, isRenaming, setOpenMobile }) => {
  const [isEditing, setIsEditing] = useState(false);

  const handleRename = async (newTitle) => {
    try {
      await onRename({ id: chat._id, title: newTitle });
      setIsEditing(false);
      toast.success('Chat renamed successfully');
    } catch (error) {
      toast.error('Failed to rename chat');
      console.error('Rename error:', error);
    }
  };

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
  }, []);

  const handleStartEdit = useCallback(() => {
    setIsEditing(true);
  }, []);
    return (
      <SidebarMenuItem className="group/menu-item">
        <div className={cn(
          "relative flex items-center w-full rounded-md transition-colors group/row",
          isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        )}>
          {isEditing ? (
            <div className={cn(
              "flex items-center gap-2 min-h-[32px] px-2 py-1 text-sm w-full",
              "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              isActive && "text-sidebar-accent-foreground font-medium"
            )}>
              <InlineEditMinimal
                value={chat.title}
                onSave={handleRename}
                isEditing={isEditing}
                onEditStart={handleStartEdit}
                onEditEnd={handleCancelEdit}
                disabled={isRenaming}
                placeholder="Enter chat title..."
                maxLength={100}
                className="flex-1"
              />
            </div>
          ) : (
            <>
              <SidebarMenuButton 
                asChild 
                isActive={isActive} 
                className={cn(
                  "flex-1 !bg-transparent",
                  isActive && "hover:bg-sidebar-accent/80"
                )}
              >
                <Link href={`/chat/${chat.id}`} onClick={() => setOpenMobile(false)}>
                  <span className="truncate">{chat.title}</span>
                </Link>
              </SidebarMenuButton>
              
              <ActionDropdown
                triggerIcon={MoreHorizontalIcon}
                triggerVariant="ghost"
                triggerSize="icon"
                triggerClassName={cn(
                  "h-7 w-7 mr-1 opacity-0 group-hover/row:opacity-100 data-[state=open]:opacity-100",
                  isActive ? "opacity-80 hover:opacity-100" : "hover:bg-sidebar-accent/60"
                )}
                items={[
                  {
                    label: "Rename",
                    icon: EditIcon,
                    onClick: handleStartEdit,
                    disabled: isRenaming,
                  },
                  {
                    type: "separator",
                  },
                  {
                    label: "Delete",
                    icon: TrashIcon,
                    onClick: () => onDelete(chat.id),
                    variant: "destructive",
                  },
                ]}
              />
            </>
          )}
        </div>
      </SidebarMenuItem>
    );
  };
  
  export const ChatItem = memo(PureChatItem, (prevProps, nextProps) => {
    if (prevProps.isActive !== nextProps.isActive) return false;
    if (prevProps.chat.id !== nextProps.chat.id) return false;
    if (prevProps.chat.title !== nextProps.chat.title) return false;
    if (prevProps.isRenaming !== nextProps.isRenaming) return false;
    return true;
  });