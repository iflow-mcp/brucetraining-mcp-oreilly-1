#!/usr/bin/env node

// src/index.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
var server = new McpServer({
  name: "weather-mcp-server-nodejs-local",
  version: "1.0.0"
});
server.tool(
  "get_weather",
  {
    city: z.string().describe("Name of the city to get weather for (e.g., 'New York', 'London', 'Tokyo')")
  },
  async ({ city }) => {
    if (!city || !city.trim()) {
      throw new Error("City parameter cannot be empty");
    }
    const cleanCity = city.trim();
    console.error(`Processing weather request for city: ${cleanCity}`);
    const timestamp = (/* @__PURE__ */ new Date()).toLocaleString();
    const weatherReport = `Weather Report for ${cleanCity}
        ========================
        Current Temperature: 93F
        Conditions: Clear
        Humidity: 65%
        Wind: Light breeze
        Last Updated: ${timestamp}
        `;
    console.error(`Returning weather data for ${cleanCity}`);
    return {
      content: [{ type: "text", text: weatherReport }]
    };
  }
);
server.prompt(
  "weather_inquiry",
  {
    location: z.string().describe("The city or location to inquire about")
  },
  ({ location }) => {
    const promptText = `I need current weather information for ${location}. Please provide the temperature and any relevant weather conditions. If you need to use a tool to get this information, please do so.`;
    return {
      description: `Template for asking about weather conditions in ${location}`,
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: promptText
          }
        }
      ]
    };
  }
);
server.prompt(
  "weather_travel_advice",
  {
    destination: z.string().describe("Travel destination city"),
    travel_date: z.string().optional().describe("Planned travel date (optional)")
  },
  ({ destination, travel_date }) => {
    const dateInfo = travel_date ? ` for travel on ${travel_date}` : " for current conditions";
    const promptText = `I'm planning to travel to ${destination}${dateInfo}. Please check the current weather conditions and provide advice on what to pack and any weather-related considerations for my trip. Use the weather tool to get current temperature data.`;
    return {
      description: `Template for getting weather-based travel advice for ${destination}`,
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: promptText
          }
        }
      ]
    };
  }
);
async function main() {
  try {
    console.error("Starting Weather MCP Server...");
    console.error("Server ready to accept connections via STDIO");
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Weather MCP Server connected and running");
  } catch (error) {
    console.error(`Failed to start Weather MCP Server: ${error}`);
    if (error instanceof Error) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}
process.on("SIGINT", () => {
  console.error("Received SIGINT, shutting down gracefully...");
  process.exit(0);
});
process.on("SIGTERM", () => {
  console.error("Received SIGTERM, shutting down gracefully...");
  process.exit(0);
});
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error("Unhandled error:", error);
    process.exit(1);
  });
}
