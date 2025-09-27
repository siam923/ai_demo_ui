'use client';

import { useParams, usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { toast } from 'sonner';
import { Loader2, MessageSquareHeart, Search, Sparkles, X } from 'lucide-react';
//

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarGroupLabel,
  useSidebar,
} from '@/components/ui/sidebar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useHistoryByAgent, useHistoryActions } from '@/hooks/query/useHistory';
import { useDebounce } from '@/hooks/use-debounce';
import { ChatItem } from './chat-item';

export function SidebarHistory({ user, token, agent }) {
  const { setOpenMobile } = useSidebar();
  const { id } = useParams();
  const pathname = usePathname();

  // Use TanStack Query hooks with search functionality
  const { 
    history, 
    isLoading, 
    isFetching,
    error, 
    refetch,
    search,
    handleSearch,
    clearSearch,
    loadMore,
    isLoadingMore,
    canLoadMore
  } = useHistoryByAgent(agent, token);
  
  const { deleteChat, renameChat, isDeleting, isRenaming } = useHistoryActions(token, agent);

  // Local state for search input (controlled input)
  const [searchInput, setSearchInput] = useState('');
  const inputRef = useRef(null);

  // Group chats by Today and Earlier to improve visual organization
  const groupedHistory = useMemo(() => {
    if (!history || history.length === 0) return { today: [], earlier: [] };
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const groups = { today: [], earlier: [] };
    for (const chat of history) {
      const ts = new Date(chat.updatedAt || chat.createdAt);
      if (!isNaN(ts) && ts >= todayStart) {
        groups.today.push(chat);
      } else {
        groups.earlier.push(chat);
      }
    }
    return groups;
  }, [history]);

  // Stable handlers to avoid unnecessary re-renders in children
  const handleItemDelete = useCallback((chatId) => {
    setDeleteId(chatId);
    setShowDeleteDialog(true);
  }, []);

  // Refresh data when pathname changes
  useEffect(() => {
    if (user && agent && token) {
      refetch();
    }
  }, [pathname, refetch, user, agent, token]);

  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    try {
      const deletePromise = deleteChat({ id: deleteId });

      toast.promise(deletePromise, {
        loading: 'Deleting chat...',
        success: () => {
          if (deleteId === id) {
            router.push('/');
          }
          return 'Chat deleted successfully';
        },
        error: 'Failed to delete chat',
      });

      await deletePromise;
    } catch (error) {
      console.error('Delete chat error:', error);
    } finally {
      setShowDeleteDialog(false);
    }
  };

  // Debounce search updates to the server while keeping the input mounted
  const debouncedSearch = useDebounce(searchInput, 350);
  useEffect(() => {
    handleSearch(debouncedSearch.trim());
  }, [debouncedSearch, handleSearch]);

  // Handle search clear
  const handleClearSearch = () => {
    setSearchInput('');
    clearSearch();
  };

  // Keep layout mounted; show inline skeletons instead of unmounting input

  if (error) {
    return (
      <SidebarGroup>
        <SidebarGroupContent>
          <div className="px-4 py-3 text-sm text-red-500">
            Failed to load chat history. Please try again.
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }

  if (!user) {
    return (
      <SidebarGroup>
        <SidebarGroupContent>
          <div className="px-4 py-3 text-sm text-muted-foreground text-center">
            AI Buddy is ready whenever you are—start a chat to see it here.
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }

  return (
    <>
      <SidebarGroup>
        <SidebarGroupContent>
          <div className="px-3 pt-3 pb-4">
            <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-[radial-gradient(circle_at_top_left,rgba(91,75,255,0.85),rgba(58,178,255,0.75))] text-white shadow-[0_20px_45px_rgba(37,51,128,0.28)]">
              <div className="absolute inset-0 bg-[linear-gradient(140deg,rgba(255,255,255,0.16),rgba(91,75,255,0.05)_55%,rgba(255,255,255,0.08))]" />
              <div className="relative flex items-start justify-between gap-4 px-5 pt-5">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.35em] text-white/80">
                    <Sparkles className="h-3 w-3" strokeWidth={1.8} />
                    Live Demo
                  </span>
                  <p className="text-lg font-semibold leading-tight tracking-tight">AI Buddy</p>
                  <p className="text-sm text-white/75">Always-on chat companion ready to jump back in.</p>
                </div>
                <div className="flex h-12 w-12 flex-none items-center justify-center rounded-full border border-white/25 bg-white/15 backdrop-blur-md shadow-[0_18px_45px_rgba(10,16,47,0.35)]">
                  <MessageSquareHeart className="h-6 w-6 text-white" strokeWidth={1.5} />
                </div>
              </div>
              <div className="relative px-5 pt-4 pb-5 text-[11px] text-white/70">
                Effortlessly resume previous conversations or create new ideas—everything is synced in real time.
              </div>
            </div>
          </div>

          {/* Search Input */}
          <div className="px-2 pb-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground/70" />
              <Input
                placeholder="Search conversations..."
                value={searchInput}
                ref={inputRef}
                onChange={(e) => setSearchInput(e.target.value)}
                className="h-10 rounded-2xl border border-transparent bg-white/80 pl-10 pr-12 text-sm shadow-[0_12px_32px_rgba(37,51,128,0.08)] transition focus-visible:border-primary/30 focus-visible:ring-2 focus-visible:ring-primary/40"
                aria-label="Search conversations"
              />
              {isFetching && (
                <Loader2 className="absolute right-9 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-primary/60" />
              )}
              {searchInput && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearSearch}
                  className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2 transform rounded-full bg-white/0 p-0 text-muted-foreground/70 hover:bg-white/40"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Chat History */}
          {isLoading ? (
            <div className="px-2 space-y-1">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-8 bg-muted/40 rounded-md animate-pulse" />
              ))}
            </div>
          ) : history?.length === 0 ? (
            <div className="px-4 py-3 text-sm text-muted-foreground text-center">
              {search ? 'No conversations match your search.' : 'Start a conversation with AI Buddy and it will appear here instantly.'}
            </div>
          ) : (
            <div className="space-y-2">
              {groupedHistory.today.length > 0 && (
                <div>
                  <SidebarGroupLabel className="px-3">Today</SidebarGroupLabel>
                  <SidebarMenu>
                    {groupedHistory.today.map((chat) => (
                      <ChatItem
                        key={chat.id}
                        chat={chat}
                        isActive={chat.id === id}
                        onDelete={handleItemDelete}
                        onRename={renameChat}
                        isRenaming={isRenaming}
                        setOpenMobile={setOpenMobile}
                      />
                    ))}
                  </SidebarMenu>
                </div>
              )}

              <div>
                {groupedHistory.earlier.length > 0 && (
                  <SidebarGroupLabel className="px-3">Earlier</SidebarGroupLabel>
                )}
                <SidebarMenu>
                  {groupedHistory.earlier.map((chat) => (
                    <ChatItem
                      key={chat.id}
                      chat={chat}
                      isActive={chat.id === id}
                      onDelete={handleItemDelete}
                      onRename={renameChat}
                      isRenaming={isRenaming}
                      setOpenMobile={setOpenMobile}
                    />
                  ))}
                </SidebarMenu>
              </div>
            </div>
          )}

          {/* Load More Button */}
          {canLoadMore && (
            <div className="px-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={loadMore}
                disabled={isLoadingMore}
                className="w-full h-9 text-sm"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Loading...
                  </>
                ) : (
                  'Load More'
                )}
              </Button>
            </div>
          )}
        </SidebarGroupContent>
      </SidebarGroup>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              chat and remove it from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}