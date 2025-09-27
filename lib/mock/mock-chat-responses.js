const DEFAULT_MODEL = "gpt-4.1-mini";
const MODEL_VERSION_SUFFIX = "2025-04-14";

const DEFAULT_USAGE_PRESETS = [
  { inputTokens: 960, outputTokens: 16, totalTokens: 976, reasoningTokens: 0, cachedInputTokens: 0 },
  { inputTokens: 1240, outputTokens: 42, totalTokens: 1282, reasoningTokens: 0, cachedInputTokens: 12 },
  { inputTokens: 880, outputTokens: 28, totalTokens: 908, reasoningTokens: 0, cachedInputTokens: 0 },
];

const MOCK_RESPONSE_TEMPLATES = [
  {
    model: DEFAULT_MODEL,
    usage: DEFAULT_USAGE_PRESETS[0],
    text: "Hi {{user}}! How can I assist you today?",
  },
  {
    model: DEFAULT_MODEL,
    usage: DEFAULT_USAGE_PRESETS[1],
    text: "Hello there! I'm your mock AI assistant for this demo. Ask me anything about the experience and I'll improvise a friendly answer.",
  },
  {
    model: "gpt-4o-mini",
    usage: DEFAULT_USAGE_PRESETS[2],
    text: "Hey! This simulated response streams in chunks so you can showcase the product flow without calling a live model.",
  },
];

function randomFromArray(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function generateOpaqueId(prefix) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 32)}`;
  }

  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

function chunkText(text) {
  const chunks = text.match(/([^\s]+\s?)/g);
  return chunks && chunks.length ? chunks : [text];
}

const PLAN_DATA_SOURCES = {
  google_ads_tag: {
    name: "Google Ads Tag",
    input: {
      sourceId: "google_ads_tag",
      summary: "Retarget high-intent visitors captured via Google Ads conversions.",
      triggers: [
        "Cart abandon after add-to-cart",
        "High value view-through impressions",
      ],
      guardrails: [
        "Respect existing Google Ads audience exclusions",
        "Sync conversion events hourly",
      ],
    },
    output: "Activating Google Ads Tag retargeting playbook for cart abandoners.",
  },
  shopify: {
    name: "Shopify",
    input: {
      sourceId: "shopify",
      summary: "Leverage Shopify purchase and CLV tiers for personalized nudges.",
      triggers: [
        "Customers with CLV > $150",
        "Back-in-stock alerts for top products",
      ],
      guardrails: [
        "Honor opt-out flags captured at checkout",
        "Limit to 2 outreach attempts per 7 days",
      ],
    },
    output: "Shopify customer segments synced for lifecycle win-back flows.",
  },
  twitter_page: {
    name: "Twitter Page",
    input: {
      sourceId: "twitter_page",
      summary: "Use trending engagement windows to boost social responsiveness.",
      triggers: [
        "Followers engaging with launch threads",
        "Video completions above 75%",
      ],
      guardrails: [
        "Pause outreach during negative sentiment spikes",
        "Respect DM opt-out preferences",
      ],
    },
    output: "Twitter audience insights routed to conversational follow-up flows.",
  },
};

const PLAN_CHANNELS = {
  email: {
    name: "Email",
    input: {
      channelId: "email",
      objective: "Recover warm traffic within 12 hours of abandonment.",
      template: {
        subject: "You left something great behind",
        preview: "Your personalized bundle is still available—grab it now.",
      },
      measurement: ["Open rate", "Placed order rate", "Revenue per send"],
    },
    output: "Email cadence scheduled for high-intent segments.",
  },
  sms: {
    name: "SMS",
    input: {
      channelId: "sms",
      objective: "Drive same-day conversions with a concise incentive.",
      template: {
        text: "{{first_name}}, your saved items ship soon. Reply YES to unlock 15% off tonight only.",
      },
      measurement: ["Click-through", "Opt-out", "Conversion"],
    },
    output: "SMS reminders queued with one-time tokenized links.",
  },
  whatsapp: {
    name: "WhatsApp",
    input: {
      channelId: "whatsapp",
      objective: "Offer conversational support for hesitant buyers.",
      template: {
        header: "Need sizing help?",
        body: "Tap to chat with a stylist and confirm your perfect fit.",
      },
      measurement: ["Reply rate", "Session starts", "Assisted conversions"],
    },
    output: "WhatsApp concierge flow active with handoff to live agents.",
  },
  ads: {
    name: "Ads",
    input: {
      channelId: "ads",
      objective: "Sustain awareness with dynamic creative rotations.",
      template: {
        headline: "Pick up where you left off",
        description: "See refreshed creatives tailored to your browsing history.",
      },
      measurement: ["ROAS", "Conversion lift", "Frequency"],
    },
    output: "Ads budget allocated to always-on remarketing set.",
  },
};

function parseRequestPayload(init) {
  if (!init || !init.body) {
    return { userInput: undefined, body: undefined };
  }

  try {
    const parsedBody = typeof init.body === "string" ? JSON.parse(init.body) : init.body;
    const parts = parsedBody?.message?.parts;
    let userInput;

    if (Array.isArray(parts)) {
      const textPart = parts.find((part) => part?.type === "text" && typeof part.text === "string");
      userInput = textPart?.text;
    }

    return { userInput, body: parsedBody };
  } catch (error) {
    console.warn("Unable to parse mock chat request body", error);
    return { userInput: undefined, body: undefined };
  }
}

function buildPlanText({ dataSourceIds = [], channelIds = [] } = {}) {
  const selectedSources = dataSourceIds
    .map((id) => PLAN_DATA_SOURCES[id])
    .filter(Boolean);

  const selectedChannels = channelIds
    .map((id) => PLAN_CHANNELS[id])
    .filter(Boolean);

  if (!selectedSources.length || !selectedChannels.length) {
    return null;
  }

  const sections = [];

  selectedSources.forEach((source, index) => {
    const jsonBlock = JSON.stringify(source.input, null, 2);
    const resultLine = source.output ? `\nResult: ${source.output}` : "";
    sections.push(`### Data Source ${index + 1}: ${source.name}\n\n` + "```json\n" + jsonBlock + "\n```" + resultLine);
  });

  selectedChannels.forEach((channel, index) => {
    const jsonBlock = JSON.stringify(channel.input, null, 2);
    const activationLine = channel.output ? `\nActivation: ${channel.output}` : "";
    sections.push(`### Channel ${index + 1}: ${channel.name}\n\n` + "```json\n" + jsonBlock + "\n```" + activationLine);
  });

  const intro = `Generating campaign plan across ${selectedSources.length} data sources and ${selectedChannels.length} channels.`;
  const outro = `\nPlan ready. Data sources connected: ${selectedSources
    .map((s) => s.name)
    .join(", ")}. Channels configured: ${selectedChannels.map((c) => c.name).join(", ")}.`;

  return [intro, ...sections, outro].join("\n\n");
}

function resolveTemplate(template, context) {
  const userLabel = context?.userInput?.trim() || "there";
  return template.text.replace(/\{\{user\}\}/g, userLabel);
}

function buildEventSequence({ model, usage, text }) {
  const messageId = generateOpaqueId("msg" + Date.now());
  const textItemId = generateOpaqueId("msg");
  const responseId = generateOpaqueId("resp");

  const events = [];
  events.push({ type: "data-stream-init", data: { model } });
  events.push({ type: "start", messageId });
  events.push({ type: "start-step" });
  events.push({
    type: "text-start",
    id: textItemId,
    providerMetadata: {
      openai: { itemId: textItemId },
    },
  });

  for (const delta of chunkText(text)) {
    events.push({ type: "text-delta", id: textItemId, delta });
  }

  events.push({ type: "text-end", id: textItemId });
  events.push({ type: "finish-step" });
  events.push({
    type: "message-metadata",
    messageMetadata: {
      modelId: `${model}-${MODEL_VERSION_SUFFIX}`,
      providerMetadata: {
        openai: {
          responseId,
          serviceTier: "default",
        },
      },
    },
  });
  events.push({
    type: "finish",
    messageMetadata: {
      totalUsage: usage,
      finishReason: "stop",
    },
  });
  events.push("[DONE]");

  return events;
}

function formatSseChunk(event) {
  if (event === "[DONE]") {
    return "data: [DONE]\n\n";
  }

  return `data: ${JSON.stringify(event)}\n\n`;
}

function createSseStream(events, signal) {
  const encoder = new TextEncoder();

  return new ReadableStream({
    start(controller) {
      let index = 0;
      const timeouts = new Set();

      const cleanup = () => {
        for (const timeoutId of timeouts) {
          clearTimeout(timeoutId);
        }
        timeouts.clear();
        if (signal) {
          signal.removeEventListener("abort", abortHandler);
        }
      };

      const pushChunk = () => {
        if (signal?.aborted) {
          cleanup();
          controller.error(new DOMException("The operation was aborted", "AbortError"));
          return;
        }

        if (index >= events.length) {
          cleanup();
          controller.close();
          return;
        }

        const event = events[index++];
        controller.enqueue(encoder.encode(formatSseChunk(event)));

        if (index < events.length) {
          const timeoutId = setTimeout(pushChunk, 80 + Math.random() * 120);
          timeouts.add(timeoutId);
        } else {
          cleanup();
          controller.close();
        }
      };

      const abortHandler = () => {
        cleanup();
        controller.error(new DOMException("The operation was aborted", "AbortError"));
      };

      if (signal) {
        signal.addEventListener("abort", abortHandler);
      }

      pushChunk();
    },
  });
}

export function mockChatFetch(_input, init = {}) {
  const { userInput, body: requestBody } = parseRequestPayload(init);
  const intent = requestBody?.intent;
  const marketingContext = requestBody?.marketingContext || {};

  const dataSourceIds = (marketingContext.dataSources || [])
    .map((source) => source?.id)
    .filter(Boolean);
  const channelIds = (marketingContext.channels || [])
    .map((channel) => channel?.id)
    .filter(Boolean);

  if ((intent === "campaign_plan" || /generate\s+plan/i.test(userInput || "")) && dataSourceIds.length && channelIds.length) {
    const planText = buildPlanText({ dataSourceIds, channelIds });

    if (planText) {
      const planEvents = buildEventSequence({
        model: DEFAULT_MODEL,
        usage: DEFAULT_USAGE_PRESETS[Math.min(
          DEFAULT_USAGE_PRESETS.length - 1,
          dataSourceIds.length + channelIds.length - 1
        )],
        text: planText,
      });

      const planStream = createSseStream(planEvents, init.signal);

      return Promise.resolve(
        new Response(planStream, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
          },
          status: 200,
          statusText: "OK",
        })
      );
    }
  }

  const template = randomFromArray(MOCK_RESPONSE_TEMPLATES);
  const resolvedText = resolveTemplate(template, { userInput });
  const events = buildEventSequence({
    model: template.model,
    usage: template.usage,
    text: resolvedText,
  });

  const stream = createSseStream(events, init.signal);

  return Promise.resolve(
    new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
      },
      status: 200,
      statusText: "OK",
    })
  );
}

export function getMockResponseTemplates() {
  return MOCK_RESPONSE_TEMPLATES.map((template) => ({ ...template }));
}


