// Mock marketing orchestration data used to simulate connecting
// external data sources and planning omnichannel campaigns.
//
// The content is informed by publicly available documentation
// from Google Ads, Shopify, and Twitter for how their respective
// integrations expose audiences and engagement metrics, along with
// email/SMS/WhatsApp/Ads channel best practices from marketing
// automation vendors. The file intentionally keeps the data static
// because the UI workstream only needs a predictable payload for
// prototyping.

import { generateUUID } from "../utils";

export const MOCK_DATA_SOURCES = [
  {
    id: "google_ads_tag",
    name: "Google Ads Tag",
    category: "Advertising",
    docsUrl: "https://support.google.com/google-ads/answer/6095821",
    description:
      "Captures site conversions, remarketing events, and granular audience attributes from Google Ads campaigns.",
    capabilities: [
      "Offline conversion imports",
      "Remarketing list refresh every 6 hours",
      "Google Signals insights",
    ],
    sampleMetrics: {
      recentConversions: 1284,
      topConversionAction: "Demo Request",
      audienceReach: 47200,
    },
    compliance: ["GDPR", "CCPA opt-out hooks"],
  },
  {
    id: "shopify",
    name: "Shopify",
    category: "Ecommerce",
    docsUrl: "https://help.shopify.com/en/manual/customers/customer-segmentation",
    description:
      "Syncs customer lifetime value tiers, product affinities, and checkout events from Shopify storefronts.",
    capabilities: [
      "Real-time order webhooks",
      "Predictive restock alerts",
      "Customer tags and segments",
    ],
    sampleMetrics: {
      activeCustomers: 18230,
      repeatPurchaseRate: "28%",
      topProductCategory: "Athleisure",
    },
    compliance: ["PCI DSS", "GDPR"],
  },
  {
    id: "twitter_page",
    name: "Twitter Page",
    category: "Social",
    docsUrl: "https://developer.twitter.com/en/docs/twitter-api/engagement-extension",
    description:
      "Aggregates follower interests, post engagement windows, and trending topics from the brand handle.",
    capabilities: [
      "Audience interests taxonomies",
      "Daily community sentiment score",
      "Video completion rate tracking",
    ],
    sampleMetrics: {
      followers: 96500,
      avgEngagementRate: "5.4%",
      peakEngagementHour: "17:00 UTC",
    },
    compliance: ["Twitter Developer Policy"],
  },
];

export const MOCK_ORCHESTRATION_CHANNELS = [
  {
    id: "email",
    name: "Email",
    bestSendWindow: "09:30-11:00 local",
    recommendedCadence: "Bi-weekly",
    sampleMessage: {
      subject: "You left high-intent shoppers waiting",
      preview: "Bring back visitors who nearly checked out with a tailored bundle.",
      body: "Hi {{first_name}}, your tailored athleisure bundle is still available. Checkout now to save 15%.",
    },
    measurement: ["Open rate", "Placed order rate", "Revenue per send"],
  },
  {
    id: "sms",
    name: "SMS",
    bestSendWindow: "16:00-19:00 local",
    recommendedCadence: "Event-triggered",
    sampleMessage: {
      text: "{{first_name}}, your cart is expiring soon. Check out to claim your reserved offer.",
    },
    measurement: ["Click-through", "Opt-out", "Conversion"],
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    bestSendWindow: "12:00-14:00 local",
    recommendedCadence: "Conversational",
    sampleMessage: {
      header: "Still thinking it over?",
      body: "Tap to chat with a stylist or get size guidance for your athleisure picks.",
    },
    measurement: ["Reply rate", "Session starts", "Assisted conversions"],
  },
  {
    id: "ads",
    name: "Ads",
    bestSendWindow: "Always-on",
    recommendedCadence: "Dynamic budget pacing",
    sampleMessage: {
      headline: "Re-engage athleisure shoppers",
      description: "Serve responsive ads featuring restocked top sellers tailored from Shopify insights.",
    },
    measurement: ["ROAS", "Conversion lift", "Frequency"],
  },
];

const wait = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

function humanizeMetricLabel(label = "") {
  return label
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function extractSignalHighlights(source) {
  return Object.entries(source.sampleMetrics || {}).map(([label, value]) => {
    const humanLabel = humanizeMetricLabel(label);
    const formattedValue =
      typeof value === "number" && Number.isFinite(value)
        ? value.toLocaleString()
        : value;

    return {
      label: humanLabel,
      value: formattedValue,
      narrative: `${humanLabel}: ${formattedValue}`,
    };
  });
}

export async function fetchMockOrchestrationCatalog() {
  // Simulate latency one would expect from an integrations catalog endpoint.
  await wait(280);
  return {
    dataSources: MOCK_DATA_SOURCES,
    channels: MOCK_ORCHESTRATION_CHANNELS,
    fetchedAt: new Date().toISOString(),
  };
}

function buildAudienceSynopsis(selectedSources) {
  if (!selectedSources.length) {
    return null;
  }

  const primary = selectedSources[0];
  const reach = selectedSources.reduce((acc, source) => {
    const impressionValue =
      source.sampleMetrics?.audienceReach ||
      source.sampleMetrics?.activeCustomers ||
      source.sampleMetrics?.followers ||
      0;
    return acc + (typeof impressionValue === "number" ? impressionValue : 0);
  }, 0);

  const insightStatements = selectedSources
    .map((source) => {
      const [firstHighlight] = extractSignalHighlights(source);
      if (!firstHighlight) return null;
      return `${source.name}: ${firstHighlight.narrative}`;
    })
    .filter(Boolean);

  return {
    segmentName: `${primary.name} high-intent audience`,
    estimatedReach: reach,
    persona: "High-intent omnichannel remarketing",
    signals: insightStatements,
    dataSources: selectedSources.map((source) => ({
      id: source.id,
      name: source.name,
      capabilities: source.capabilities,
      docsUrl: source.docsUrl,
      signalHighlights: extractSignalHighlights(source),
    })),
    coreNeeds: [
      "Recover nearly-converted shoppers with contextual nudges",
      "Unify paid and owned channel timing to avoid fatigue",
      "Respect consent preferences captured across integrations",
    ],
  };
}

export function createCampaignBlueprint({
  dataSourceIds,
  channelIds,
  persona = "Growth Marketer",
}) {
  const selectedSources = MOCK_DATA_SOURCES.filter((source) =>
    dataSourceIds?.includes(source.id)
  );
  const selectedChannels = MOCK_ORCHESTRATION_CHANNELS.filter((channel) =>
    channelIds?.includes(channel.id)
  );

  if (!selectedSources.length || !selectedChannels.length) {
    return null;
  }

  const audience = buildAudienceSynopsis(selectedSources);
  const campaignId = generateUUID();
  const now = Date.now();

  const dataSourceConnections = selectedSources.map((source, index) => ({
    id: source.id,
    name: source.name,
    status: "CONNECTED",
    lastSyncedAt: new Date(now - (index + 1) * 5 * 60 * 1000).toISOString(),
    syncLatencyMinutes: 5 + index * 3,
    capabilities: source.capabilities,
    compliance: source.compliance,
    docsUrl: source.docsUrl,
    signalHighlights: extractSignalHighlights(source),
  }));

  const channelPurposeLookup = {
    email: "Recover high intent browsing sessions with an offer",
    sms: "Drive immediate action with expiring incentives",
    whatsapp: "Offer live support for hesitant shoppers",
    ads: "Sustain awareness with responsive creatives",
    push: "Remind mobile users at peak engagement",
    voice: "Trigger concierge follow-ups for VIPs",
    messenger: "Continue the conversation in social inboxes",
  };

  const executionPlan = selectedChannels.map((channel, index) => {
    const sourceScaffold = selectedSources[index % selectedSources.length];
    const sourceName = sourceScaffold?.name ?? selectedSources[0].name;

    const [windowRange = channel.bestSendWindow, timezoneLabel = "local"] =
      (channel.bestSendWindow || "").split(" ");
    const [windowStart, windowEnd] = windowRange.split("-");

    const signalHighlights = extractSignalHighlights(sourceScaffold).map(
      (highlight) => highlight.narrative
    );

    return {
      sequence: index + 1,
      channelId: channel.id,
      channelName: channel.name,
      objective: channelPurposeLookup[channel.id] ||
        "Activate next best action for this audience",
      rightTime: {
        windowRange: windowRange || channel.bestSendWindow,
        windowStart: windowStart || channel.bestSendWindow,
        windowEnd: windowEnd || channel.bestSendWindow,
        timezone: timezoneLabel || "local",
        cadence: channel.recommendedCadence,
      },
      message: channel.sampleMessage,
      targetAudience: {
        segment: audience.segmentName,
        estimatedReach: audience.estimatedReach,
        primaryDataSource: sourceName,
        supportingSignals: signalHighlights,
      },
      complianceGuardrails: [
        "Respect opted-out statuses from all data sources",
        "Apply channel-level frequency caps",
      ],
      measurementPlan: channel.measurement,
    };
  });

  const activationTimeline = [
    ...dataSourceConnections.map((connection) => ({
      type: "data_source_connection",
      label: connection.name,
      status: connection.status,
      detail:
        connection.signalHighlights[0]?.narrative ||
        "Synced latest signals",
    })),
    {
      type: "audience_ready",
      label: audience.segmentName,
      status: "READY",
      detail: `Estimated reach ${
        typeof audience.estimatedReach === "number"
          ? audience.estimatedReach.toLocaleString()
          : audience.estimatedReach
      }`,
    },
    ...executionPlan.map((plan) => ({
      type: "channel_plan",
      label: plan.channelName,
      status: "ORCHESTRATED",
      detail: `${plan.rightTime.windowRange} ${plan.rightTime.timezone}`,
    })),
  ];

  const orchestration = selectedChannels.map((channel, index) => {
    const sourceScaffold = selectedSources[index % selectedSources.length];
    const sourceName = sourceScaffold?.name ?? selectedSources[0].name;

    return {
      channelId: channel.id,
      channelName: channel.name,
      recommendedSendWindow: channel.bestSendWindow,
      cadence: channel.recommendedCadence,
      creative: channel.sampleMessage,
      audienceAlignment: {
        segment: audience.segmentName,
        primaryDataSource: sourceName,
        guardrails: [
          "Frequency cap: 3 impressions per user / 7 days",
          "Respect channel-level opt-out and consent flags",
        ],
      },
      measurementPlan: channel.measurement,
    };
  });

  return {
    blueprintId: campaignId,
    generatedAt: new Date().toISOString(),
    ownerPersona: persona,
    summary: {
      objective:
        "Coordinate paid and owned channels to convert high intent shoppers",
      narrative: `Synthesised ${selectedSources.length} data sources into a ${selectedChannels.length}-channel activation plan.`,
    },
    connections: {
      dataSources: dataSourceConnections,
      channels: selectedChannels.map((channel) => ({
        id: channel.id,
        name: channel.name,
        bestSendWindow: channel.bestSendWindow,
        recommendedCadence: channel.recommendedCadence,
      })),
    },
    audience,
    executionPlan,
    activationTimeline,
    prerequisites: selectedSources.map((source) => ({
      id: source.id,
      name: source.name,
      compliance: source.compliance,
      description: source.description,
    })),
    orchestration,
    successCriteria: [
      "Improve conversion rate from remarketing audiences by 15%",
      "Reduce manual segmentation work by leveraging synced data",
    ],
  };
}

