import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { batsman_style, bowler_style, ball_type, ball_variation, spin_turn_angle, ball_speed } = await req.json();

    if (!batsman_style || !bowler_style || !ball_type || !ball_variation) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    const prompt = `You are an expert cricket analyst AI. Given the following match scenario, recommend the top 5 best batting shots the batsman should play. Return ONLY valid JSON, no markdown.

Scenario:
- Batsman Style: ${batsman_style}
- Bowler Style: ${bowler_style}
- Ball Type: ${ball_type}
- Ball Variation: ${ball_variation}
${spin_turn_angle ? `- Spin/Turn Angle: ${spin_turn_angle}` : ""}
${ball_speed ? `- Ball Speed: ${ball_speed}` : ""}

Return a JSON array of objects with these fields:
- "shot": name of the recommended shot
- "confidence": a number 0-100 representing how suitable this shot is
- "matchCount": estimated relevance score 1-20
- "description": a brief 1-2 sentence explanation of why this shot works here

Example format:
[{"shot":"Cover Drive","confidence":92,"matchCount":15,"description":"Ideal against full-length deliveries outside off stump."}]

Return exactly 5 recommendations sorted by confidence descending.`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      }),
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      throw new Error(`AI gateway error: ${errText}`);
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "[]";

    // Parse JSON from AI response (strip markdown fences if present)
    const jsonStr = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const recommendations = JSON.parse(jsonStr);

    return new Response(JSON.stringify(recommendations), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
