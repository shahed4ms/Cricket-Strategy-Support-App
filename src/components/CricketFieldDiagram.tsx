import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";

interface FieldSlot {
  id: string;
  name: string;
  x: number;
  y: number;
  description: string;
  side: "off" | "leg" | "straight";
  role: string;
}

const ALL_SLOTS: FieldSlot[] = [
{ id: "first_slip", name: "1st Slip", x: 15, y: -10, description: "Close catching position behind the batsman on the off side for edges.", side: "off", role: "Catching" },
{ id: "second_slip", name: "2nd Slip", x: 20, y: -13, description: "Wider slip for thicker edges. Works in tandem with 1st slip.", side: "off", role: "Catching" },
{ id: "gully", name: "Gully", x: 25, y: -18, description: "Catches cut shots and thick edges. Between slips and point.", side: "off", role: "Catching" },
{ id: "point", name: "Point", x: 35, y: -25, description: "Stops square cuts and drives. Key position on the off side.", side: "off", role: "Saving runs" },
{ id: "cover", name: "Cover", x: 30, y: -38, description: "Intercepts cover drives. One of the most athletic fielding positions.", side: "off", role: "Saving runs" },
{ id: "extra_cover", name: "Extra Cover", x: 22, y: -44, description: "Between cover and mid-off. Stops drives through the gap.", side: "off", role: "Saving runs" },
{ id: "mid_off", name: "Mid Off", x: 12, y: -46, description: "Straight fielder on the off side. Stops straight and off drives.", side: "off", role: "Saving runs" },
{ id: "third_man", name: "Third Man", x: 44, y: -5, description: "Deep behind square on off side. Saves runs from edges and late cuts.", side: "off", role: "Boundary" },
{ id: "deep_point", name: "Deep Point", x: 46, y: -25, description: "Boundary at point. Stops powerful square cuts.", side: "off", role: "Boundary" },
{ id: "deep_cover", name: "Deep Cover", x: 42, y: -38, description: "On the boundary at cover. Stops lofted drives.", side: "off", role: "Boundary" },
{ id: "long_off", name: "Long Off", x: 22, y: -52, description: "Boundary straight on the off side. Catches lofted straight drives.", side: "off", role: "Boundary" },
{ id: "silly_point", name: "Silly Point", x: 8, y: -18, description: "Very close on off side. Catches bat-pad chances, especially vs spin.", side: "off", role: "Catching" },
{ id: "leg_slip", name: "Leg Slip", x: -14, y: -10, description: "Behind the batsman on leg side. Catches deflections off pads and bat.", side: "leg", role: "Catching" },
{ id: "short_leg", name: "Short Leg", x: -10, y: -17, description: "Very close on leg side. Catches bat-pad chances from spin.", side: "leg", role: "Catching" },
{ id: "square_leg", name: "Square Leg", x: -35, y: -22, description: "Square on the leg side. Stops pulls and sweeps.", side: "leg", role: "Saving runs" },
{ id: "mid_wicket", name: "Mid Wicket", x: -28, y: -38, description: "Between square leg and mid-on. Key for flicks and on-drives.", side: "leg", role: "Saving runs" },
{ id: "mid_on", name: "Mid On", x: -12, y: -46, description: "Straight fielder on the leg side. Stops on-drives.", side: "leg", role: "Saving runs" },
{ id: "fine_leg", name: "Fine Leg", x: -42, y: -5, description: "Behind square on leg side. Saves runs from flicks and glances.", side: "leg", role: "Boundary" },
{ id: "deep_square", name: "Deep Square Leg", x: -46, y: -25, description: "Boundary at square leg. Stops powerful pulls.", side: "leg", role: "Boundary" },
{ id: "deep_mid_wicket", name: "Deep Mid Wicket", x: -42, y: -38, description: "Boundary at mid-wicket. Catches lofted shots.", side: "leg", role: "Boundary" },
{ id: "long_on", name: "Long On", x: -20, y: -52, description: "Boundary straight on leg side. Catches lofted straight hits.", side: "leg", role: "Boundary" },
{ id: "cow_corner", name: "Cow Corner", x: -36, y: -48, description: "Between deep mid-wicket and long-on. Named for agricultural cross-bat shots.", side: "leg", role: "Boundary" }];


const FIXED: FieldSlot[] = [
{ id: "wicketkeeper", name: "Wicketkeeper", x: 2, y: 2, description: "Behind the stumps. Takes catches, stumpings, and run-outs.", side: "straight", role: "Catching" },
{ id: "bowler", name: "Bowler", x: 0, y: -28, description: "Delivers the ball and fields off own bowling.", side: "straight", role: "Bowling" }];


const DEFAULT_PLACEMENTS = [
"first_slip", "gully", "point", "cover", "mid_off",
"mid_on", "mid_wicket", "square_leg", "fine_leg"];


// Shot → which field positions counter it (ideal positions + WK always counts)
const SHOT_FIELD_MAP: Record<string, {positions: string[];description: string;}> = {
  "Cover Drive": {
    positions: ["cover", "extra_cover", "mid_off", "deep_cover", "long_off"],
    description: "Front-foot drive through covers. Needs cover region fielders."
  },
  "Straight Drive": {
    positions: ["mid_off", "mid_on", "long_off", "long_on"],
    description: "Driven straight past the bowler. Mid-off and mid-on are key."
  },
  "On Drive": {
    positions: ["mid_on", "mid_wicket", "long_on", "cow_corner"],
    description: "Driven through the on side. Mid-on and mid-wicket region."
  },
  "Cut Shot": {
    positions: ["point", "gully", "third_man", "deep_point"],
    description: "Square cut on the off side. Point, gully, and third man cover this."
  },
  "Pull Shot": {
    positions: ["square_leg", "deep_square", "mid_wicket", "deep_mid_wicket", "fine_leg"],
    description: "Cross-bat against short balls. Square leg and deep square leg region."
  },
  "Hook Shot": {
    positions: ["fine_leg", "deep_square", "square_leg"],
    description: "Against bouncers to leg side. Fine leg and deep square are vital."
  },
  "Sweep Shot": {
    positions: ["square_leg", "deep_square", "fine_leg", "short_leg"],
    description: "Against spin, swept to leg side. Square leg region + short leg for top edges."
  },
  "Reverse Sweep": {
    positions: ["point", "third_man", "deep_point", "gully"],
    description: "Reversed to off side vs spin. Point and third man cover this."
  },
  "Flick": {
    positions: ["mid_wicket", "square_leg", "fine_leg", "deep_mid_wicket"],
    description: "Wristy flick through leg side. Mid-wicket and square leg region."
  },
  "Leg Glance": {
    positions: ["fine_leg", "leg_slip", "square_leg"],
    description: "Fine deflection to leg. Fine leg and leg slip are critical."
  },
  "Defensive Shot": {
    positions: ["silly_point", "short_leg", "first_slip", "second_slip", "leg_slip"],
    description: "Close catchers for edges and bat-pad. Slips and short positions."
  },
  "Lofted Shot": {
    positions: ["long_off", "long_on", "deep_cover", "deep_mid_wicket", "cow_corner"],
    description: "Aerial shots over the infield. Boundary riders are essential."
  },
  "Paddle Sweep": {
    positions: ["fine_leg", "leg_slip", "short_leg"],
    description: "Delicate sweep fine on leg side. Fine leg covers this area."
  }
};

const ROLE_COLORS: Record<string, string> = {
  Catching: "hsl(0 72% 51%)",
  "Saving runs": "hsl(145 70% 40%)",
  Boundary: "hsl(45 90% 55%)",
  Bowling: "hsl(45 90% 55%)"
};

const ROLE_BG: Record<string, string> = {
  Catching: "bg-destructive",
  "Saving runs": "bg-primary",
  Boundary: "bg-secondary",
  Bowling: "bg-accent"
};

function analyzeField(placements: string[]) {
  const occupied = new Set(placements);
  const results: {shot: string;accuracy: number;covered: string[];missing: string[];description: string;}[] = [];

  for (const [shot, info] of Object.entries(SHOT_FIELD_MAP)) {
    const covered = info.positions.filter((p) => occupied.has(p));
    const missing = info.positions.filter((p) => !occupied.has(p));
    const accuracy = Math.round(covered.length / info.positions.length * 100);
    results.push({ shot, accuracy, covered, missing, description: info.description });
  }

  results.sort((a, b) => b.accuracy - a.accuracy);
  return results;
}

interface CricketFieldDiagramProps {
  className?: string;
}

const CricketFieldDiagram = ({ className }: CricketFieldDiagramProps) => {
  const [placements, setPlacements] = useState<string[]>(DEFAULT_PLACEMENTS);
  const [selected, setSelected] = useState<FieldSlot | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);

  const getSlot = (id: string) => ALL_SLOTS.find((s) => s.id === id)!;

  const analysis = useMemo(() => analyzeField(placements), [placements]);
  const overallAccuracy = useMemo(() => {
    if (analysis.length === 0) return 0;
    return Math.round(analysis.reduce((sum, a) => sum + a.accuracy, 0) / analysis.length);
  }, [analysis]);

  const handleSlotClick = (slotId: string) => {
    const slot = ALL_SLOTS.find((s) => s.id === slotId);
    if (!slot) return;
    const fielderIdx = placements.indexOf(slotId);

    if (dragging !== null) {
      if (fielderIdx !== -1 && fielderIdx !== dragging) {
        const newP = [...placements];
        newP[dragging] = slotId;
        newP[fielderIdx] = placements[dragging];
        setPlacements(newP);
      } else if (fielderIdx === -1) {
        const newP = [...placements];
        newP[dragging] = slotId;
        setPlacements(newP);
      }
      setDragging(null);
      setSelected(slot);
    } else if (fielderIdx !== -1) {
      setDragging(fielderIdx);
      setSelected(slot);
    } else {
      setSelected(slot);
    }
  };

  const handleFixedClick = (slot: FieldSlot) => {
    setDragging(null);
    setSelected(slot);
  };

  const cancelDrag = () => setDragging(null);

  const resetField = () => {
    setPlacements([...DEFAULT_PLACEMENTS]);
    setDragging(null);
    setSelected(null);
  };

  const occupiedSet = new Set(placements);

  return (
    <div className={className}>
      {/* Controls */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <button
          onClick={resetField}
          className="px-4 py-2 rounded-md text-sm font-display tracking-wide bg-muted text-muted-foreground hover:bg-muted/80 transition-all">
          
          Reset Field
        </button>
        {dragging !== null &&
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2">
            <span className="text-sm text-primary font-display tracking-wide animate-pulse">
              Moving: {getSlot(placements[dragging]).name} — tap a slot to place
            </span>
            <button onClick={cancelDrag} className="text-xs text-muted-foreground underline">Cancel</button>
          </motion.div>
        }
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Field SVG */}
        <div className="relative flex-1 aspect-square max-w-[520px] mx-auto w-full">
          <svg viewBox="-55 -58 110 68" className="w-full h-full">
            <ellipse cx="0" cy="-22" rx="52" ry="52" fill="hsl(145 40% 18%)" stroke="hsl(145 40% 28%)" strokeWidth="0.5" />
            <ellipse cx="0" cy="-22" rx="25" ry="25" fill="none" stroke="hsl(145 50% 30%)" strokeWidth="0.3" strokeDasharray="1.5 1" />
            <rect x="-1.5" y="-27" width="3" height="14" rx="0.3" fill="hsl(40 30% 28%)" stroke="hsl(40 30% 38%)" strokeWidth="0.2" />
            <line x1="-0.6" y1="-13.5" x2="0.6" y2="-13.5" stroke="hsl(40 50% 60%)" strokeWidth="0.35" />
            <line x1="-0.6" y1="-27" x2="0.6" y2="-27" stroke="hsl(40 50% 60%)" strokeWidth="0.35" />
            <line x1="-3" y1="-13" x2="3" y2="-13" stroke="hsl(0 0% 80% / 0.3)" strokeWidth="0.15" />
            <line x1="-3" y1="-27.5" x2="3" y2="-27.5" stroke="hsl(0 0% 80% / 0.3)" strokeWidth="0.15" />
            <text x="42" y="6" fill="hsl(0 0% 60%)" fontSize="2.2" fontFamily="sans-serif" opacity="0.4">OFF</text>
            <text x="-46" y="6" fill="hsl(0 0% 60%)" fontSize="2.2" fontFamily="sans-serif" opacity="0.4">LEG</text>
            <circle cx="0" cy="-13" r="1" fill="hsl(45 90% 55%)" />
            <text x="2.5" y="-12.5" fill="hsl(45 90% 55%)" fontSize="1.6" fontFamily="sans-serif" opacity="0.7">Bat</text>

            {/* Empty slots */}
            {ALL_SLOTS.map((slot) => {
              if (occupiedSet.has(slot.id)) return null;
              return (
                <g key={slot.id} onClick={() => handleSlotClick(slot.id)} className="cursor-pointer">
                  <circle
                    cx={slot.x} cy={slot.y}
                    r={dragging !== null ? 2.5 : 1.8}
                    fill={dragging !== null ? "hsl(145 70% 40% / 0.15)" : "hsl(0 0% 50% / 0.08)"}
                    stroke={dragging !== null ? "hsl(145 70% 40% / 0.5)" : "hsl(0 0% 50% / 0.15)"}
                    strokeWidth="0.3" strokeDasharray={dragging !== null ? "1 0.5" : "0.8 0.5"} />
                  
                  {dragging !== null &&
                  <text x={slot.x} y={slot.y + 4} fill="hsl(0 0% 70%)" fontSize="1.3" fontFamily="sans-serif" textAnchor="middle" opacity="0.6">{slot.name}</text>
                  }
                </g>);

            })}

            {/* Placed fielders */}
            {placements.map((slotId, idx) => {
              const slot = getSlot(slotId);
              const isDragging = dragging === idx;
              const color = ROLE_COLORS[slot.role] || "hsl(145 70% 40%)";
              return (
                <g key={`fielder-${idx}`} onClick={() => handleSlotClick(slotId)} className="cursor-pointer">
                  <circle cx={slot.x} cy={slot.y} r={isDragging ? 2.2 : 1.5} fill={color} opacity={isDragging ? 0.5 : 0.9} stroke={isDragging ? "hsl(0 0% 100%)" : "none"} strokeWidth="0.4" />
                  <text x={slot.x} y={slot.y + 3.5} fill="hsl(0 0% 90%)" fontSize="1.5" fontFamily="sans-serif" textAnchor="middle" opacity={isDragging ? 1 : 0.75} fontWeight={isDragging ? "bold" : "normal"}>{slot.name}</text>
                </g>);

            })}

            {/* Fixed */}
            <g onClick={() => handleFixedClick(FIXED[0])} className="cursor-pointer">
              <circle cx={FIXED[0].x} cy={FIXED[0].y} r="1.5" fill="hsl(0 72% 51%)" opacity="0.9" />
              <text x={FIXED[0].x} y={FIXED[0].y + 3.5} fill="hsl(0 0% 90%)" fontSize="1.5" fontFamily="sans-serif" textAnchor="middle" opacity="0.75">WK</text>
            </g>
            <g onClick={() => handleFixedClick(FIXED[1])} className="cursor-pointer">
              <circle cx={FIXED[1].x} cy={FIXED[1].y} r="1.5" fill="hsl(45 90% 55%)" opacity="0.9" />
              <text x={FIXED[1].x} y={FIXED[1].y + 3.5} fill="hsl(0 0% 90%)" fontSize="1.5" fontFamily="sans-serif" textAnchor="middle" opacity="0.75">Bowler</text>
            </g>
          </svg>
        </div>

        {/* Details panel */}
        <div className="lg:w-72 flex-shrink-0 space-y-4">
          {/* Overall accuracy */}
          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-display text-sm tracking-wide text-muted-foreground">FIELD ACCURACY</span>
                <span className={`font-display text-2xl font-bold ${overallAccuracy >= 60 ? "text-primary" : overallAccuracy >= 35 ? "text-secondary" : "text-destructive"}`}>
                  {overallAccuracy}%
                </span>
              </div>
              <Progress value={overallAccuracy} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">
                Average coverage against all shot types
              </p>
            </CardContent>
          </Card>

          {/* Position info */}
          <AnimatePresence mode="wait">
            {selected ?
            <motion.div key={selected.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="rounded-lg border border-border bg-card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`w-3 h-3 rounded-full ${ROLE_BG[selected.role] || "bg-primary"}`} />
                  <h3 className="font-display text-lg font-bold text-primary-foreground">{selected.name}</h3>
                </div>
                <span className="inline-block text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded font-display tracking-wide mb-3">
                  {selected.role} · {selected.side} side
                </span>
                <p className="text-sm text-muted-foreground leading-relaxed mb-3">{selected.description}</p>
                {FIXED.some((f) => f.id === selected.id) &&
              <p className="text-xs text-muted-foreground/60 italic">Fixed position — cannot be moved</p>
              }
              </motion.div> :

            <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-lg border border-border/50 bg-card/50 p-5">
                <p className="text-muted-foreground text-sm mb-2">Tap a <strong>fielder</strong> to pick it up, then tap an empty slot to place it.</p>
                <p className="text-muted-foreground text-xs mb-4">WK and Bowler are fixed. The other 9 can be rearranged.</p>
                <div className="space-y-2">
                  <p className="text-xs font-display tracking-wide text-muted-foreground mb-1">LEGEND</p>
                  {Object.entries(ROLE_BG).map(([role, color]) =>
                <div key={role} className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                      <span className="text-xs text-muted-foreground">{role}</span>
                    </div>
                )}
                </div>
              </motion.div>
            }
          </AnimatePresence>
        </div>
      </div>

      {/* Shot analysis section */}
      <div className="mt-8">
        <h2 className="font-display text-xl font-bold mb-1 text-primary-foreground">SHOT COVERAGE ANALYSIS</h2>
        <p className="text-muted-foreground text-sm mb-4">How well your field setup defends against each shot type</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {analysis.map((item, i) =>
          <motion.div
            key={item.shot}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}>
            
              <Card className={`border-border/50 ${item.accuracy === 100 ? "border-primary/40 bg-primary/5" : item.accuracy === 0 ? "border-destructive/30 bg-destructive/5" : ""}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display text-sm font-bold">{item.shot}</h3>
                    <span className={`font-display text-lg font-bold ${item.accuracy >= 60 ? "text-primary" : item.accuracy >= 30 ? "text-secondary" : "text-destructive"}`}>
                      {item.accuracy}%
                    </span>
                  </div>
                  <Progress value={item.accuracy} className="h-1" />
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>);

};

export default CricketFieldDiagram;