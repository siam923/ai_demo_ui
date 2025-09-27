"use client";

import cx from "classnames";
import { useMemo, useState } from "react";

import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Database, ChevronRight, Loader2 } from "lucide-react";

const humanizeLabel = (text = "") =>
  text
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatMetricValue = (value) => {
  if (typeof value === "number") {
    return value.toLocaleString();
  }
  return value;
};

export function OrchestrationPlannerSheet({
  availableDataSources,
  availableChannels,
  selectedDataSourceIds,
  selectedChannelIds,
  onToggleDataSource,
  onToggleChannel,
  loading,
  error,
}) {
  const [activeTab, setActiveTab] = useState("data-sources");
  const [dataQuery, setDataQuery] = useState("");
  const [channelQuery, setChannelQuery] = useState("");

  const totalDataSources = availableDataSources?.length || 0;
  const totalChannels = availableChannels?.length || 0;
  const connectedSources = selectedDataSourceIds?.length || 0;
  const connectedChannels = selectedChannelIds?.length || 0;

  const filteredDataSources = useMemo(() => {
    if (!Array.isArray(availableDataSources)) return [];
    const term = dataQuery.trim().toLowerCase();
    if (!term) return availableDataSources;
    return availableDataSources.filter((source) => {
      const haystack = [source.name, source.description, source.category]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [availableDataSources, dataQuery]);

  const filteredChannels = useMemo(() => {
    if (!Array.isArray(availableChannels)) return [];
    const term = channelQuery.trim().toLowerCase();
    if (!term) return availableChannels;
    return availableChannels.filter((channel) => {
      const haystack = [channel.name, channel.bestSendWindow, channel.recommendedCadence]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [availableChannels, channelQuery]);

  const renderDataSources = () => {
    if (loading) {
      return (
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-muted-foreground/30 bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          <Loader2 size={12} className="animate-spin" />
          Loading catalog...
        </div>
      );
    }

    if (error) {
      return (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error?.message || "Unable to load orchestration catalog. Try again later."}
        </div>
      );
    }

    if (!filteredDataSources.length) {
      return (
        <div className="rounded-lg border border-muted-foreground/20 bg-muted/40 px-3 py-4 text-center text-xs text-muted-foreground">
          {dataQuery ? "No data sources match your search." : "No data sources available in the mock catalog."}
        </div>
      );
    }

    return (
      <ScrollArea className="flex-1 min-h-0 pr-1">
        <div className="space-y-3 pb-2">
          {filteredDataSources.map((source) => (
            <DataSourceItem
              key={source.id}
              source={source}
              isSelected={selectedDataSourceIds?.includes(source.id)}
              onToggle={onToggleDataSource}
            />
          ))}
        </div>
        <ScrollBar orientation="vertical" className="w-1.5" />
      </ScrollArea>
    );
  };

  const renderChannels = () => {
    if (!filteredChannels.length) {
      return (
        <div className="rounded-lg border border-muted-foreground/20 bg-muted/40 px-3 py-4 text-center text-xs text-muted-foreground">
          {channelQuery ? "No channels match your search." : "No channels configured in the mock catalog yet."}
        </div>
      );
    }

    return (
      <ScrollArea className="flex-1 min-h-0 pr-1">
        <div className="space-y-3 pb-2">
          {filteredChannels.map((channel) => (
            <ChannelItem
              key={channel.id}
              channel={channel}
              isSelected={selectedChannelIds?.includes(channel.id)}
              onToggle={onToggleChannel}
            />
          ))}
        </div>
        <ScrollBar orientation="vertical" className="w-1.5" />
      </ScrollArea>
    );
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          data-testid="external-data-sources-button"
          className={cx(
            "inline-flex items-center gap-1 rounded-md h-9 px-2.5 text-xs font-medium border transition-colors",
            connectedSources
              ? "border-primary/60 text-primary bg-primary/5 hover:bg-primary/10"
              : "border-dashed border-primary/60 text-primary hover:bg-primary/10"
          )}
          variant="ghost"
          title="Connect external data sources"
        >
          <Database size={14} />
          <span className="hidden sm:inline">Connect data</span>
          <span className="ml-0.5 rounded-full bg-primary text-primary-foreground px-1.5 py-0.5 text-[10px] font-semibold">
            {connectedSources}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="sm:max-w-xl p-0">
        <div className="flex h-full flex-col">
          <SheetHeader className="gap-2">
            <SheetTitle className="text-base">Orchestration Planner</SheetTitle>
            <SheetDescription className="text-sm">
              Connect marketing signals and activation channels so the AI can synthesize an executable campaign blueprint.
            </SheetDescription>
          </SheetHeader>

          <div className="px-4">
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 p-3 text-xs text-muted-foreground">
              <span className="font-medium text-primary">What happens:</span>
              <span>The AI reads your connected sources to understand audiences and triggers.</span>
              <span>It aligns the best messages per channel and streams JSON playbooks you can hand off to engineering.</span>
            </div>
          </div>

          <div className="px-4 pt-3">
            <div className="flex items-center gap-2">
              <Badge variant={connectedSources ? "default" : "outline"} className="text-[10px] font-medium">
                {connectedSources}/{totalDataSources} sources
              </Badge>
              <Badge variant={connectedChannels ? "default" : "outline"} className="text-[10px] font-medium">
                {connectedChannels}/{totalChannels} channels
              </Badge>
            </div>
          </div>

          <div className="px-4 pb-3 pt-2">
            <div className="inline-flex items-center gap-1 rounded-lg bg-muted/60 p-1">
              <Button
                type="button"
                size="sm"
                variant={activeTab === "data-sources" ? "default" : "ghost"}
                className={cx("px-3 text-xs", activeTab === "data-sources" ? "shadow" : "text-muted-foreground")}
                onClick={() => setActiveTab("data-sources")}
              >
                Data sources
              </Button>
              <Button
                type="button"
                size="sm"
                variant={activeTab === "channels" ? "default" : "ghost"}
                className={cx("px-3 text-xs", activeTab === "channels" ? "shadow" : "text-muted-foreground")}
                onClick={() => setActiveTab("channels")}
              >
                Channels
              </Button>
            </div>
          </div>

          <div className="flex flex-1 min-h-0 flex-col gap-3 px-4 pb-4">
            {activeTab === "data-sources" ? (
              <div className="flex h-full min-h-0 flex-col gap-3">
                <Input
                  value={dataQuery}
                  onChange={(event) => setDataQuery(event.target.value)}
                  placeholder="Search data sources"
                  className="h-9 text-xs"
                />
                <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {connectedSources} connected · {totalDataSources} available
                </div>
                {renderDataSources()}
              </div>
            ) : (
              <div className="flex h-full min-h-0 flex-col gap-3">
                <Input
                  value={channelQuery}
                  onChange={(event) => setChannelQuery(event.target.value)}
                  placeholder="Search channels"
                  className="h-9 text-xs"
                />
                <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {connectedChannels} connected · {totalChannels} available
                </div>
                {renderChannels()}
              </div>
            )}
          </div>

          <SheetFooter className="border-t bg-muted/40">
            <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
              <div>
                <div className="font-medium text-foreground">Next: Generate plan</div>
                <div>The AI will stream markdown JSON per source and channel so you can review or export.</div>
              </div>
              <SheetClose asChild>
                <Button size="sm" variant="outline">
                  Done
                </Button>
              </SheetClose>
            </div>
          </SheetFooter>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DataSourceItem({ source, isSelected, onToggle }) {
  const metrics = Object.entries(source.sampleMetrics || {}).slice(0, 2);
  const capabilities = (source.capabilities || []).slice(0, 3);

  return (
    <div
      className={cx(
        "rounded-xl border bg-background p-3 text-left transition-colors",
        isSelected && "border-primary/60 bg-primary/5"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">{source.name}</p>
          <p className="text-xs text-muted-foreground">{source.description}</p>
        </div>
        <Switch
          checked={isSelected}
          onCheckedChange={() => onToggle?.(source.id)}
          aria-label={`Toggle ${source.name}`}
        />
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        {metrics.map(([label, value]) => (
          <MetricBadge key={label} label={label} value={value} />
        ))}
      </div>

      {capabilities.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {capabilities.map((capability) => (
            <TagChip key={capability} label={capability} />
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>{source.category}</span>
        <a
          href={source.docsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          Docs
          <ChevronRight size={12} />
        </a>
      </div>
    </div>
  );
}

function ChannelItem({ channel, isSelected, onToggle }) {
  const messageEntries = Object.entries(channel.sampleMessage || {});

  return (
    <div
      className={cx(
        "rounded-xl border bg-background p-3 text-left transition-colors",
        isSelected && "border-primary/60 bg-primary/5"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">{channel.name}</p>
          <p className="text-xs text-muted-foreground">
            {channel.bestSendWindow} • {channel.recommendedCadence}
          </p>
        </div>
        <Switch
          checked={isSelected}
          onCheckedChange={() => onToggle?.(channel.id)}
          aria-label={`Toggle ${channel.name}`}
        />
      </div>

      <div className="mt-2 space-y-2 text-xs text-muted-foreground">
        {messageEntries.map(([key, value]) => (
          <div key={key}>
            <div className="font-medium text-foreground/80">{humanizeLabel(key)}</div>
            <div>{value}</div>
          </div>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {(channel.measurement || []).map((metric) => (
          <TagChip key={metric} label={metric} />
        ))}
      </div>
    </div>
  );
}

function MetricBadge({ label, value }) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
      {humanizeLabel(label)}:
      <span className="text-foreground/90">{formatMetricValue(value)}</span>
    </span>
  );
}

function TagChip({ label }) {
  if (!label) return null;

  return (
    <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
      {label}
    </span>
  );
}
