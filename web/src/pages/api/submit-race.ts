export const prerender = false;

import type { APIRoute } from "astro";

interface SubmitPayload {
  name: string;
  website: string;
  registration_url?: string;
  date_start: string;
  date_end?: string;
  city: string;
  state?: string;
  country: string;
  registration_status: string;
  description?: string;
  series?: string;
  prize_usd?: number;
  distances: Array<{ miles: number; km: number; label?: string }>;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export const POST: APIRoute = async ({ request, locals }) => {
  const token = (locals.runtime?.env as Record<string, string> | undefined)?.GITHUB_TOKEN;
  if (!token) {
    return new Response(JSON.stringify({ error: "Server misconfiguration: missing GITHUB_TOKEN" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body: SubmitPayload;
  try {
    body = await request.json() as SubmitPayload;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { name, website, registration_url, date_start, date_end, city, state, country,
          registration_status, description, series, prize_usd, distances } = body;

  if (!name || !website || !date_start || !city || !country || !registration_status || !distances?.length) {
    return new Response(JSON.stringify({ error: "Missing required fields" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const OWNER = "sethbroughton";
  const REPO = "gravel-race-directory";
  const BRANCH_BASE = "main";
  const FILE_PATH = "data/races.json";
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };

  // 1. Get current file content + SHA
  const fileRes = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`,
    { headers }
  );
  if (!fileRes.ok) {
    return new Response(JSON.stringify({ error: "Failed to fetch races.json from GitHub" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
  const fileData = await fileRes.json() as { content: string; sha: string };
  const currentRaces = JSON.parse(atob(fileData.content.replace(/\n/g, ""))) as Array<Record<string, unknown>>;

  // 2. Build new race object
  const id = slugify(name);
  if (currentRaces.some((r) => r.id === id)) {
    return new Response(JSON.stringify({ error: `A race with id "${id}" already exists. Please open a GitHub issue instead.` }), {
      status: 409,
      headers: { "Content-Type": "application/json" },
    });
  }

  const newRace: Record<string, unknown> = {
    id,
    name,
    dates: [
      {
        start: date_start,
        ...(date_end ? { end: date_end } : {}),
      },
    ],
    location: {
      city,
      ...(state ? { state } : {}),
      country,
    },
    distances,
    website,
    ...(registration_url ? { registration_url } : {}),
    registration_status,
    ...(description ? { description } : {}),
    ...(series ? { series } : {}),
    ...(prize_usd ? { prize_money: { total_usd: prize_usd } } : {}),
  };

  const updatedRaces = [...currentRaces, newRace];
  const updatedContent = btoa(unescape(encodeURIComponent(JSON.stringify(updatedRaces, null, 2) + "\n")));

  // 3. Get HEAD SHA for main branch
  const refRes = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH_BASE}`,
    { headers }
  );
  if (!refRes.ok) {
    return new Response(JSON.stringify({ error: "Failed to get main branch SHA" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
  const refData = await refRes.json() as { object: { sha: string } };
  const mainSha = refData.object.sha;

  // 4. Create a new branch
  const branchName = `add-race-${id}-${Date.now()}`;
  const branchRes = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/git/refs`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({ ref: `refs/heads/${branchName}`, sha: mainSha }),
    }
  );
  if (!branchRes.ok) {
    return new Response(JSON.stringify({ error: "Failed to create branch" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }

  // 5. Commit updated file to new branch
  const commitRes = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`,
    {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: `feat: add ${name}`,
        content: updatedContent,
        sha: fileData.sha,
        branch: branchName,
      }),
    }
  );
  if (!commitRes.ok) {
    return new Response(JSON.stringify({ error: "Failed to commit race data" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }

  // 6. Open pull request
  const prBody = `## New Race Submission: ${name}

Submitted via the gravel-race-directory website form.

**Location:** ${[city, state, country].filter(Boolean).join(", ")}
**Date:** ${date_start}${date_end ? ` – ${date_end}` : ""}
**Website:** ${website}
**Distances:** ${distances.map((d) => `${d.miles}mi / ${d.km}km`).join(", ")}

---
*Data licensed under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).*`;

  const prRes = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/pulls`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        title: `feat: add ${name}`,
        body: prBody,
        head: branchName,
        base: BRANCH_BASE,
      }),
    }
  );
  if (!prRes.ok) {
    return new Response(JSON.stringify({ error: "Failed to open pull request" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
  const prData = await prRes.json() as { html_url: string };

  return new Response(JSON.stringify({ pr_url: prData.html_url }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
