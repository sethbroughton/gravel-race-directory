#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListResourcesRequestSchema, ListToolsRequestSchema, ReadResourceRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
const __dirname = dirname(fileURLToPath(import.meta.url));
const RACES_PATH = join(__dirname, "../../data/races.json");
function loadRaces() {
    const raw = readFileSync(RACES_PATH, "utf-8");
    return JSON.parse(raw);
}
function matchesMonth(dates, month) {
    return dates.some((d) => {
        const m = new Date(d.start).getUTCMonth() + 1;
        return m === month;
    });
}
function matchesDistance(distances, minMiles, maxMiles) {
    return distances.some((d) => {
        if (minMiles !== undefined && d.miles < minMiles)
            return false;
        if (maxMiles !== undefined && d.miles > maxMiles)
            return false;
        return true;
    });
}
const server = new Server({ name: "gravel-race-directory", version: "1.0.0" }, { capabilities: { resources: {}, tools: {} } });
// Resources
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: [
        {
            uri: "gravel://races",
            name: "All Gravel Races",
            description: "Complete list of gravel bike races",
            mimeType: "application/json",
        },
    ],
}));
server.setRequestHandler(ReadResourceRequestSchema, async (req) => {
    if (req.params.uri === "gravel://races") {
        const races = loadRaces();
        return {
            contents: [
                {
                    uri: "gravel://races",
                    mimeType: "application/json",
                    text: JSON.stringify(races, null, 2),
                },
            ],
        };
    }
    throw new Error(`Unknown resource: ${req.params.uri}`);
});
// Tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
        {
            name: "search_races",
            description: "Search and filter gravel races by country, month, distance, series, tags, surface, registration status, and prize money. Returns matching races.",
            inputSchema: {
                type: "object",
                properties: {
                    country: {
                        type: "string",
                        description: "ISO 3166-1 alpha-2 country code (e.g. 'US', 'GB', 'DE')",
                    },
                    month: {
                        type: "number",
                        description: "Month number (1-12) to filter races by",
                    },
                    min_miles: {
                        type: "number",
                        description: "Minimum race distance in miles",
                    },
                    max_miles: {
                        type: "number",
                        description: "Maximum race distance in miles",
                    },
                    series: {
                        type: "string",
                        description: "Race series name (e.g. 'Life Time Grand Prix')",
                    },
                    surface: {
                        type: "string",
                        description: "Surface type (e.g. 'gravel', 'singletrack', 'pavement')",
                    },
                    tag: {
                        type: "string",
                        description: "Tag to filter by (e.g. 'iconic', 'beginner-friendly', 'UCI')",
                    },
                    registration_status: {
                        type: "string",
                        enum: ["open", "closed", "waitlist", "announced", "unknown"],
                        description: "Filter by registration status",
                    },
                    has_prize_money: {
                        type: "boolean",
                        description: "If true, only return races with prize money",
                    },
                    query: {
                        type: "string",
                        description: "Free text search across race name, description, location, and tags",
                    },
                    limit: {
                        type: "number",
                        description: "Maximum number of results to return (default: 20)",
                    },
                },
            },
        },
        {
            name: "get_race",
            description: "Get full details for a specific race by its ID",
            inputSchema: {
                type: "object",
                properties: {
                    id: {
                        type: "string",
                        description: "Race ID slug (e.g. 'unbound-gravel')",
                    },
                },
                required: ["id"],
            },
        },
        {
            name: "list_series",
            description: "List all race series/organizations in the directory",
            inputSchema: {
                type: "object",
                properties: {},
            },
        },
        {
            name: "stats",
            description: "Get summary statistics about the race directory",
            inputSchema: {
                type: "object",
                properties: {},
            },
        },
    ],
}));
server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const races = loadRaces();
    if (req.params.name === "get_race") {
        const { id } = req.params.arguments;
        const race = races.find((r) => r.id === id);
        if (!race) {
            return {
                content: [{ type: "text", text: `No race found with id: ${id}` }],
                isError: true,
            };
        }
        return {
            content: [{ type: "text", text: JSON.stringify(race, null, 2) }],
        };
    }
    if (req.params.name === "list_series") {
        const series = [...new Set(races.map((r) => r.series).filter(Boolean))].sort();
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({ series, count: series.length }, null, 2),
                },
            ],
        };
    }
    if (req.params.name === "stats") {
        const countries = [...new Set(races.map((r) => r.location.country))];
        const withPrize = races.filter((r) => r.prize_money?.total_usd);
        const totalPrize = withPrize.reduce((sum, r) => sum + (r.prize_money?.total_usd ?? 0), 0);
        const allTags = races.flatMap((r) => r.tags ?? []);
        const tagCounts = {};
        for (const tag of allTags) {
            tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
        }
        const topTags = Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([tag, count]) => ({ tag, count }));
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        total_races: races.length,
                        countries: countries.sort(),
                        country_count: countries.length,
                        races_with_prize_money: withPrize.length,
                        total_prize_money_usd: totalPrize,
                        top_tags: topTags,
                    }, null, 2),
                },
            ],
        };
    }
    if (req.params.name === "search_races") {
        const args = req.params.arguments;
        let results = races;
        if (args.country) {
            results = results.filter((r) => r.location.country.toUpperCase() === args.country.toUpperCase());
        }
        if (args.month) {
            results = results.filter((r) => matchesMonth(r.dates, args.month));
        }
        if (args.min_miles !== undefined || args.max_miles !== undefined) {
            results = results.filter((r) => matchesDistance(r.distances, args.min_miles, args.max_miles));
        }
        if (args.series) {
            const s = args.series.toLowerCase();
            results = results.filter((r) => r.series?.toLowerCase().includes(s));
        }
        if (args.surface) {
            const surf = args.surface.toLowerCase();
            results = results.filter((r) => r.surface?.some((s) => s.toLowerCase() === surf));
        }
        if (args.tag) {
            const tag = args.tag.toLowerCase();
            results = results.filter((r) => r.tags?.some((t) => t.toLowerCase() === tag));
        }
        if (args.registration_status) {
            results = results.filter((r) => r.registration_status === args.registration_status);
        }
        if (args.has_prize_money) {
            results = results.filter((r) => (r.prize_money?.total_usd ?? 0) > 0);
        }
        if (args.query) {
            const q = args.query.toLowerCase();
            results = results.filter((r) => r.name.toLowerCase().includes(q) ||
                r.description?.toLowerCase().includes(q) ||
                r.location.city.toLowerCase().includes(q) ||
                r.location.state?.toLowerCase().includes(q) ||
                r.tags?.some((t) => t.toLowerCase().includes(q)) ||
                r.series?.toLowerCase().includes(q));
        }
        const limit = args.limit ?? 20;
        const trimmed = results.slice(0, limit);
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        total_matches: results.length,
                        returned: trimmed.length,
                        races: trimmed,
                    }, null, 2),
                },
            ],
        };
    }
    throw new Error(`Unknown tool: ${req.params.name}`);
});
const transport = new StdioServerTransport();
await server.connect(transport);
