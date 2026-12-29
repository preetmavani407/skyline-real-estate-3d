import { NextRequest, NextResponse } from "next/server";
import { aiRecommendSchema } from "@/lib/validation";
import { isAiConfigured } from "@/lib/supabase/env";
import { SEED_APARTMENTS } from "@/lib/data/seed";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = aiRecommendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  // Strictly enforce rule #21: only activate AI features when a real AI API is configured
  if (!isAiConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        status: "unavailable",
        message:
          "AI Property Concierge is currently unavailable because AI_PROVIDER and AI_API_KEY are not configured on the server. Use deterministic search filters on /explore instead.",
      },
      { status: 503 }
    );
  }

  const candidates = SEED_APARTMENTS.filter((a) => a.status === "available")
    .filter((a) => (!parsed.data.preferredBhk ? true : a.bhk === parsed.data.preferredBhk))
    .filter((a) => (!parsed.data.budgetMax ? true : a.total_price <= parsed.data.budgetMax))
    .filter((a) =>
      !parsed.data.preferredCity
        ? true
        : a.city.toLowerCase() === parsed.data.preferredCity.toLowerCase()
    )
    .slice(0, 8)
    .map((a) => ({
      id: a.id,
      flat_number: a.flat_number,
      project: a.project_name,
      city: a.city,
      bhk: a.bhk,
      carpet_sqft: a.carpet_area_sqft,
      facing: a.facing,
      price_inr: a.total_price,
    }));

  if (candidates.length === 0) {
    return NextResponse.json({
      configured: true,
      provider: process.env.AI_PROVIDER?.toLowerCase(),
      recommendation:
        "No available units matched those exact filters. Widen your budget, city, or BHK preference to receive curated recommendations.",
      candidates: [],
    });
  }

  const provider = process.env.AI_PROVIDER?.toLowerCase();
  const apiKey = process.env.AI_API_KEY!;
  const promptText = `You are SKYLINE's Indian luxury real estate advisor. Given the buyer preference: ${JSON.stringify(
    parsed.data
  )}, recommend the top 3 units from this available inventory list with concise rationale in INR: ${JSON.stringify(
    candidates
  )}.`;

  try {
    if (provider === "openai") {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: promptText }],
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: `Configured OpenAI request failed (HTTP ${res.status}).` },
          { status: 502 }
        );
      }
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      return NextResponse.json({
        configured: true,
        provider: "openai",
        recommendation: json.choices?.[0]?.message?.content ?? "No response.",
        candidates: candidates.slice(0, 3),
      });
    }

    if (provider === "gemini") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
          }),
          signal: AbortSignal.timeout(15000),
        }
      );
      if (!res.ok) {
        return NextResponse.json(
          { error: `Configured Gemini request failed (HTTP ${res.status}).` },
          { status: 502 }
        );
      }
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      return NextResponse.json({
        configured: true,
        provider: "gemini",
        recommendation:
          json.candidates?.[0]?.content?.parts?.[0]?.text ?? "No response.",
        candidates: candidates.slice(0, 3),
      });
    }

    return NextResponse.json(
      {
        configured: false,
        status: "unavailable",
        message: `Unsupported AI_PROVIDER "${provider}". Use "gemini" or "openai".`,
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { error: "Configured AI provider request failed or timed out." },
      { status: 502 }
    );
  }
}
