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
    const { batsman_style, bowler_style, ball_type, shot } = await req.json();

    if (!batsman_style || !bowler_style || !ball_type || !shot) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    const prompt = `You are an expert cricket bowling strategist AI. Given the following match scenario, recommend counter-strategies for the bowler. Return ONLY valid JSON, no markdown.

Scenario:
- Batsman Style: ${batsman_style}
- Bowler Style: ${bowler_style}
- Ball Type: ${ball_type}
- Shot Being Played by Batsman: ${shot}

Return a JSON array of 2-4 counter-strategy objects with these fields:
- "shot": the shot being countered (same as input)
- "ball_speed": recommended bowling speed (e.g. "130-135 km/h", "85-90 km/h")
- "counter_variations": array of 2-4 ball variations to bowl (e.g. ["Yorker", "Slower Ball", "Bouncer"])
- "field_positions": array of 3-6 recommended fielding positions (e.g. ["Mid-on", "Deep square leg", "Slip"])
- "confidence": a number 70-99 representing strategy effectiveness

Example format:
[{"shot":"Cover Drive","ball_speed":"135-140 km/h","counter_variations":["Yorker","In Swing"],"field_positions":["Mid-off","Extra cover","Short cover"],"confidence":88}]

Sort by confidence descending.`;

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
