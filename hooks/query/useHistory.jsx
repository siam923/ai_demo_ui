"use client";
import { HistoryApi } from "@/api/history/history.api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useCallback, useEffect } from "react";

const DEFAULT_LIMIT = 20;

export const HISTORY_QUERY_KEYS = {
  all: ["history"],
  byAgent: (agent, search) => ["history", "agent", agent, { search }],
};

/**
 * Hook for fetching chat history by agent with search and pagination
 */
export function useHistoryByAgent(agent, _token, initialLimit = DEFAULT_LIMIT) {
  const [search, setSearch] = useState("");
  const [allHistory, setAllHistory] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasLoadedMore, setHasLoadedMore] = useState(false);

  const enabled = !!agent;

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: HISTORY_QUERY_KEYS.byAgent(agent, search),
    queryFn: () =>
      HistoryApi.getChatByAgent({
        agent,
        search: search || undefined,
        limit: initialLimit,
        page: 1,
      }),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    // Keep UI stable while fetching background updates
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  });

  // Handle the response structure - if API returns { success: true, data: [...] }
  const history = data?.docs || [];
  const pagination = data && "totalDocs" in data
    ? {
        totalDocs: data.totalDocs,
        totalPages: data.totalPages,
        currentPage: data.page,
        limit: data.limit,
        hasNextPage: data.hasNextPage,
        hasPrevPage: data.hasPrevPage,
      }
    : {
        totalDocs: history.length,
        totalPages: 1,
        currentPage: 1,
        limit: history.length,
        hasNextPage: false,
        hasPrevPage: false,
      };

  // Load more functionality
  const loadMoreMutation = useMutation({
    mutationFn: (page) =>
      HistoryApi.getChatByAgent({
        agent,
        search: search || undefined,
        limit: initialLimit,
        page,
      }),
    onSuccess: (newData) => {
      const newHistory = newData?.docs || [];
      // Append new results to existing history
      setAllHistory(prev => [...prev, ...newHistory]);
      setCurrentPage(prev => prev + 1);
      setHasLoadedMore(true);
    },
  });

  const loadMore = useCallback(() => {
    if (pagination.hasNextPage && !loadMoreMutation.isPending) {
      loadMoreMutation.mutate(currentPage + 1);
    }
  }, [pagination.hasNextPage, loadMoreMutation, currentPage]);

  // Search functionality
  const handleSearch = useCallback((searchTerm) => {
    setSearch(searchTerm);
    setCurrentPage(1);
    setAllHistory([]);
    setHasLoadedMore(false);
  }, []);

  // Clear search
  const clearSearch = useCallback(() => {
    setSearch("");
    setCurrentPage(1);
    setAllHistory([]);
    setHasLoadedMore(false);
  }, []);

  // Reset when search changes
  useEffect(() => {
    if (data) {
      setAllHistory([]);
      setCurrentPage(1);
      setHasLoadedMore(false);
    }
  }, [data, search]);

  // Combine initial history with loaded more history
  const combinedHistory = hasLoadedMore ? [...history, ...allHistory] : history;

  return {
    history: combinedHistory,
    pagination,
    isLoading,
    isFetching,
    error,
    refetch,
    search,
    handleSearch,
    clearSearch,
    loadMore,
    isLoadingMore: loadMoreMutation.isPending,
    canLoadMore: pagination.hasNextPage && !loadMoreMutation.isPending,
  };
}

/**
 * Hook for history operations (delete)
 */
export function useHistoryActions(_token, agent) {
  const queryClient = useQueryClient();

  // Delete chat mutation
  const deleteChatMutation = useMutation({
    mutationFn: ({ id }) => HistoryApi.deleteChat({ id }),
    onMutate: async ({ id }) => {
      // Cancel all queries for this agent (regardless of search term)
      await queryClient.cancelQueries({ 
        queryKey: ["history", "agent", agent]
      });
      
      // Get all cached queries for this agent
      const queryCache = queryClient.getQueryCache();
      const queries = queryCache.findAll({ 
        queryKey: ["history", "agent", agent]
      });
      
      const previousQueries = [];
      
      // Update all cached queries for this agent
      queries.forEach((query) => {
        const previousData = query.state.data;
        if (previousData) {
          previousQueries.push({
            queryKey: query.queryKey,
            data: previousData
          });
          
          // Handle the API response structure { success: true, docs: [...] }
          const currentChats = previousData.docs || previousData || [];
          const filteredChats = currentChats.filter(chat => chat.id !== id);
          
          // Update the cached data by filtering out the deleted chat
          if (previousData.docs) {
            // If it's the API response structure, maintain the same structure
            queryClient.setQueryData(query.queryKey, {
              ...previousData,
              docs: filteredChats,
              totalDocs: Math.max(0, (previousData.totalDocs || 0) - 1)
            });
          } else {
            // If it's a direct array, set it directly
            queryClient.setQueryData(query.queryKey, filteredChats);
          }
        }
      });
      
      return { previousQueries };
    },
    onSuccess: () => {
      // Invalidate all queries for this agent to ensure fresh data
      queryClient.invalidateQueries({ 
        queryKey: ["history", "agent", agent]
      });
    },
    onError: (error, variables, context) => {
      // Roll back the optimistic updates if there was an error
      if (context?.previousQueries) {
        context.previousQueries.forEach(({ queryKey, data }) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      console.error('Delete chat error:', error);
      // Error handling will be done in the component
      throw error;
    },
  });

  // Rename chat mutation
  const renameChatMutation = useMutation({
    mutationFn: ({ id, title }) => HistoryApi.renameChat({ id, title }),
    onMutate: async ({ id, title }) => {
      // Cancel all queries for this agent (regardless of search term)
      await queryClient.cancelQueries({ 
        queryKey: ["history", "agent", agent]
      });
      
      // Get all cached queries for this agent
      const queryCache = queryClient.getQueryCache();
      const queries = queryCache.findAll({ 
        queryKey: ["history", "agent", agent]
      });
      
      const previousQueries = [];
      
      // Update all cached queries for this agent
      queries.forEach((query) => {
        const previousData = query.state.data;
        if (previousData) {
          previousQueries.push({
            queryKey: query.queryKey,
            data: previousData
          });
          
          // Handle the API response structure { success: true, docs: [...] }
          const currentChats = previousData.docs || previousData || [];
          const updatedChats = currentChats.map(chat => 
            chat.id === id ? { ...chat, title } : chat
          );
          
          // Update the cached data with new title
          if (previousData.docs) {
            // If it's the API response structure, maintain the same structure
            queryClient.setQueryData(query.queryKey, {
              ...previousData,
              docs: updatedChats
            });
          } else {
            // If it's a direct array, set it directly
            queryClient.setQueryData(query.queryKey, updatedChats);
          }
        }
      });
      
      return { previousQueries };
    },
    onSuccess: () => {
      // Invalidate all queries for this agent to ensure fresh data
      queryClient.invalidateQueries({ 
        queryKey: ["history", "agent", agent]
      });
    },
    onError: (error, variables, context) => {
      // Roll back the optimistic updates if there was an error
      if (context?.previousQueries) {
        context.previousQueries.forEach(({ queryKey, data }) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      console.error('Rename chat error:', error);
      // Error handling will be done in the component
      throw error;
    },
  });

  return {
    deleteChat: deleteChatMutation.mutateAsync,
    renameChat: renameChatMutation.mutateAsync,
    isDeleting: deleteChatMutation.isPending,
    isRenaming: renameChatMutation.isPending,
  };
} 