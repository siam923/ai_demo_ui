// Central definition of available MCP tools and their display metadata
// Extend this list as new tools become available in the MCP context

export const MCP_TOOLS = [
  {
    id: "calculator",
    name: "Calculator",
    emoji: "🧮",
    description: "Perform quick arithmetic inside the chat",
  },
];

export const getMcpToolById = (id) => MCP_TOOLS.find((t) => t.id === id);


