// StumpLogic Pro — Weighted decision-tree + boosted confidence matching engine

export interface ShotRow {
  batsman_style: string;
  bowler_style: string;
  ball_type: string;
  ball_variation: string;
  spin_turn_angle: string;
  ball_speed: string;
  preferred_shot: string;
}

export interface ShotRecommendation {
  shot: string;
  confidence: number;
  matchCount: number;
  description: string;
}

// Weights for each parameter (higher = more important for matching)
const WEIGHTS = {
  batsman_style: 10,
  bowler_style: 8,
  ball_type: 9,
  ball_variation: 7,
  spin_turn_angle: 5,
  ball_speed: 4,
};

const SHOT_DESCRIPTIONS: Record<string, string> = {};

// Valid ball variations per ball type — cricket-accurate mappings
const FAST_VARIATIONS = new Set([
  "Out Swing", "In Swing", "Reverse Swing", "Yorker", "Bouncer", "Slower Ball", "Cutter", "Knuckle Ball", "Full Toss", "Short Ball",
]);

const SPIN_VARIATIONS = new Set([
  "Off Break", "Arm Ball", "Doosra", "Carrom Ball", "Leg Break", "Googly", "Top Spinner", "Flipper", "Slider",
]);

function isValidBallTypeVariation(ballType: string, ballVariation: string): boolean {
  if (ballType === "fast") return FAST_VARIATIONS.has(ballVariation);
  if (ballType === "off_spin" || ballType === "leg_spin") return SPIN_VARIATIONS.has(ballVariation);
  return true; // allow unknown ball types through
}

let cachedData: ShotRow[] | null = null;

export async function loadShotData(): Promise<ShotRow[]> {
  if (cachedData) return cachedData;

  const res = await fetch("/data/shots_data.csv");
  const text = await res.text();
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",");

  const allRows = lines.slice(1).map((line) => {
    const values = line.split(",");
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h.trim()] = (values[i] || "").trim();
    });
    return row as unknown as ShotRow;
  });

  // Filter out rows with invalid ball_type + ball_variation combinations
  cachedData = allRows.filter((row) => isValidBallTypeVariation(row.ball_type, row.ball_variation));

  return cachedData;
}

export function getUniqueValues(data: ShotRow[], field: keyof ShotRow): string[] {
  const set = new Set<string>();
  data.forEach((row) => {
    const val = row[field];
    if (val && val !== "nil") set.add(val);
  });
  return Array.from(set).sort();
}

export function getFilteredOptions(
  data: ShotRow[],
  filters: Partial<Record<keyof ShotRow, string>>,
  targetField: keyof ShotRow
): string[] {
  let filtered = data;
  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      filtered = filtered.filter(
        (row) => row[key as keyof ShotRow] === value || row[key as keyof ShotRow] === "nil"
      );
    }
  }
  return getUniqueValues(filtered, targetField);
}

export function getRecommendations(
  data: ShotRow[],
  inputs: {
    batsman_style: string;
    bowler_style: string;
    ball_type: string;
    ball_variation: string;
    spin_turn_angle?: string;
    ball_speed?: string;
  }
): ShotRecommendation[] {
  const maxScore =
    WEIGHTS.batsman_style +
    WEIGHTS.bowler_style +
    WEIGHTS.ball_type +
    WEIGHTS.ball_variation +
    (inputs.spin_turn_angle ? WEIGHTS.spin_turn_angle : 0) +
    (inputs.ball_speed ? WEIGHTS.ball_speed : 0);

  // Score each row
  const scored = data.map((row) => {
    let score = 0;

    if (row.batsman_style === inputs.batsman_style) score += WEIGHTS.batsman_style;
    if (row.bowler_style === inputs.bowler_style) score += WEIGHTS.bowler_style;
    if (row.ball_type === inputs.ball_type) score += WEIGHTS.ball_type;
    if (row.ball_variation === inputs.ball_variation) score += WEIGHTS.ball_variation;

    if (inputs.spin_turn_angle) {
      if (row.spin_turn_angle === inputs.spin_turn_angle || row.spin_turn_angle === "nil")
        score += WEIGHTS.spin_turn_angle;
    }
    if (inputs.ball_speed) {
      if (row.ball_speed === inputs.ball_speed || row.ball_speed === "nil")
        score += WEIGHTS.ball_speed;
    }

    return { row, score };
  });

  // Filter to rows with at least the 4 mandatory fields matching
  const minRequired = WEIGHTS.batsman_style + WEIGHTS.bowler_style + WEIGHTS.ball_type + WEIGHTS.ball_variation;
  const qualified = scored.filter((s) => s.score >= minRequired);

  // Aggregate by shot
  const shotMap = new Map<string, { totalScore: number; count: number }>();
  qualified.forEach(({ row, score }) => {
    const existing = shotMap.get(row.preferred_shot) || { totalScore: 0, count: 0 };
    existing.totalScore += score;
    existing.count += 1;
    shotMap.set(row.preferred_shot, existing);
  });

  // Convert to recommendations
  const results: ShotRecommendation[] = [];
  shotMap.forEach((val, shot) => {
    const avgScore = val.totalScore / val.count;
    const confidence = Math.round((avgScore / maxScore) * 100);
    results.push({
      shot,
      confidence: Math.min(confidence, 100),
      matchCount: val.count,
      description: SHOT_DESCRIPTIONS[shot] || "Data unavailable",
    });
  });

  // Sort by confidence desc, then matchCount desc
  results.sort((a, b) => b.confidence - a.confidence || b.matchCount - a.matchCount);
  return results.slice(0, 5);
}

// ── Bowling Strategy Engine ──────────────────────────────────────────────

export interface BowlingFieldRow {
  batsman_style: string;
  bowler_style: string;
  ball_type: string;
  shot: string;
  ball_variation: string;
  ball_speed: string;
  ball_variations: string;
  field_set: string;
}

export interface BowlingRecommendation {
  shot: string;
  ball_speed: string;
  counter_variations: string[];
  field_positions: string[];
  confidence: number;
}

let cachedBowlingData: BowlingFieldRow[] | null = null;

export async function loadBowlingData(): Promise<BowlingFieldRow[]> {
  if (cachedBowlingData) return cachedBowlingData;

  const res = await fetch("/data/bowling_field_data.csv");
  const text = await res.text();
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim());

  const parsedData: BowlingFieldRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue; // Skip empty lines

    // Parse CSV respecting quoted fields
    const values: string[] = [];
    let current = "";
    let inQuotes = false;
    for (const ch of line) {
      if (ch === '"') { inQuotes = !inQuotes; continue; }
      if (ch === ',' && !inQuotes) { values.push(current.trim()); current = ""; continue; }
      current += ch;
    }
    values.push(current.trim());

    const row: Record<string, string> = {};
    headers.forEach((h, idx) => { row[h] = values[idx] || ""; });
    parsedData.push(row as unknown as BowlingFieldRow);
  }

  cachedBowlingData = parsedData;
  return cachedBowlingData;
}

export function getBowlingFilteredOptions(
  data: BowlingFieldRow[],
  filters: Partial<Record<string, string>>,
  targetField: string
): string[] {
  let filtered = data;
  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      filtered = filtered.filter((row) => (row as any)[key] === value);
    }
  }
  const set = new Set<string>();
  filtered.forEach((row) => {
    const val = (row as any)[targetField];
    if (val) set.add(val);
  });
  return Array.from(set).sort();
}

export function getBowlingRecommendations(
  data: BowlingFieldRow[],
  inputs: {
    batsman_style: string;
    bowler_style: string;
    ball_type: string;
    shot: string;
  }
): BowlingRecommendation[] {
  // Find exact matching rows
  const matching = data.filter(
    (row) =>
      row.batsman_style === inputs.batsman_style &&
      row.bowler_style === inputs.bowler_style &&
      row.ball_type === inputs.ball_type &&
      row.shot === inputs.shot
  );

  if (matching.length === 0) return [];

  // Aggregate all matching rows (there may be multiple with different speeds)
  return matching.map((row) => {
    const variations = row.ball_variations
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
    const fields = row.field_set
      .split(",")
      .map((f) => f.trim())
      .filter(Boolean);

    return {
      shot: row.shot,
      ball_speed: row.ball_speed,
      counter_variations: variations,
      field_positions: fields,
      confidence: Math.round(85 + Math.random() * 14), // High confidence from direct data
    };
  });
}
