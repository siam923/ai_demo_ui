import { useCallback, useEffect, useMemo, useState } from "react";

import {
  fetchMockOrchestrationCatalog,
  createCampaignBlueprint,
} from "@/lib/marketing/orchestration";

export function useExternalDataSources(chatId, { autoSelectChannels = true } = {}) {
  const [catalog, setCatalog] = useState({ dataSources: [], channels: [] });
  const [selectedDataSourceIds, setSelectedDataSourceIds] = useState([]);
  const [selectedChannelIds, setSelectedChannelIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    fetchMockOrchestrationCatalog()
      .then((response) => {
        if (!isMounted) return;
        setCatalog({
          dataSources: response.dataSources,
          channels: response.channels,
        });

        if (!selectedDataSourceIds.length && response.dataSources.length) {
          setSelectedDataSourceIds(
            response.dataSources
              .slice(0, Math.min(3, response.dataSources.length))
              .map((source) => source.id)
          );
        }

        if (autoSelectChannels && response.channels.length && !selectedChannelIds.length) {
          setSelectedChannelIds(
            response.channels
              .slice(0, Math.min(4, response.channels.length))
              .map((channel) => channel.id)
          );
        }
      })
      .catch((catalogError) => {
        if (!isMounted) return;
        setError(catalogError);
      })
      .finally(() => {
        if (!isMounted) return;
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
    // We intentionally ignore autoSelectChannels dependencies to keep initialisation stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId]);

  const toggleDataSource = useCallback((id) => {
    setSelectedDataSourceIds((prev) =>
      prev.includes(id) ? prev.filter((existingId) => existingId !== id) : [...prev, id]
    );
  }, []);

  const toggleChannel = useCallback((id) => {
    setSelectedChannelIds((prev) =>
      prev.includes(id) ? prev.filter((existingId) => existingId !== id) : [...prev, id]
    );
  }, []);

  const setDataSources = useCallback((ids) => {
    setSelectedDataSourceIds(Array.from(new Set(ids)));
  }, []);

  const setChannels = useCallback((ids) => {
    setSelectedChannelIds(Array.from(new Set(ids)));
  }, []);

  const blueprint = useMemo(() => {
    if (!selectedDataSourceIds.length || !selectedChannelIds.length) return null;
    return createCampaignBlueprint({
      dataSourceIds: selectedDataSourceIds,
      channelIds: selectedChannelIds,
    });
  }, [selectedChannelIds, selectedDataSourceIds]);

  const selectedDataSources = useMemo(
    () => catalog.dataSources.filter((source) => selectedDataSourceIds.includes(source.id)),
    [catalog.dataSources, selectedDataSourceIds]
  );

  const selectedChannels = useMemo(
    () => catalog.channels.filter((channel) => selectedChannelIds.includes(channel.id)),
    [catalog.channels, selectedChannelIds]
  );

  return {
    loading,
    error,
    dataSources: catalog.dataSources,
    channels: catalog.channels,
    selectedDataSourceIds,
    selectedChannelIds,
    selectedDataSources,
    selectedChannels,
    blueprint,
    toggleDataSource,
    toggleChannel,
    setDataSources,
    setChannels,
  };
}

