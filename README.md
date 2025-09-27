# AskAI Marketing Orchestrator (Mock)

A Perplexity-style chat experience that showcases how an AI copilot could orchestrate omnichannel campaigns. Users connect mock marketing data sources and activation channels, then generate a streamed JSON blueprint describing the right message, channel, timing, and guardrails for the selected audience.

## Features

- **Perplexity-inspired chat UI** powered by the Vercel AI SDK mock transport.
- **Orchestration Planner sheet** to connect marketing data sources (e.g., Google Ads Tag, Shopify, Twitter Page) and activation channels (Email, SMS, WhatsApp, Ads).
- **Streaming campaign blueprint**: once the minimum 3 sources and 4 channels are connected, the assistant streams markdown JSON blocks summarising each source and channel playbook.
- **Attachment-ready input** with drag/drop, paste support, and AI tool toggles to mimic richer chat environments.

## Getting Started

```bash
npm install
npm run dev
```

Visit `http://localhost:3000/chat/demo` (or any chat ID) to explore the experience. The mock transport means no backend setup is required.

## How It Works

1. Launch the **Connect data** sheet and choose the mock sources/channels.
2. Click **Generate Plan** in the composer footer.
3. Watch the assistant stream a structured payload (markdown + `json` blocks) describing the right time/right message/right channel plan. The payload is intentionally shaped so it can be converted into a real orchestration job later.

## Technology

- Next.js App Router + Tailwind UI primitives
- Vercel AI SDK (mock transport) for chat streaming
- Radix UI Sheet, ScrollArea, Popover components for planner UX

## Notes

- All data is mocked for demo purposes. Replace `mock-chat-responses.js` with a real transport when ready to integrate a backend or live LLM.
- The streaming plan currently targets Google Ads Tag, Shopify, Twitter Page, Email, SMS, WhatsApp, and Ads, but the catalog is easy to extend.
