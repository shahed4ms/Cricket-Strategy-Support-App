import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  RotateCcw,
  Zap,
  Target,
  MapPin,
  Gamepad2,
} from "lucide-react";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  loadBowlingData,
  getBowlingFilteredOptions,
  getBowlingRecommendations,
  type BowlingFieldRow,
  type BowlingRecommendation,
} from "@/lib/stumpLogicEngine";
import { useAuth } from "@/contexts/AuthContext";

const TOGGLE_FIELDS = ["batsman_style", "bowler_style"];

const FIELDS = [
  { key: "batsman_style", label: "Batsman Style", required: true },
  { key: "bowler_style", label: "Bowler Style", required: true },
  { key: "ball_type", label: "Ball Type", required: true },
  { key: "shot", label: "Shot Being Played", required: true },
] as const;

const DISPLAY_LABELS: Record<string, string> = {};

const BowlingStrategy = () => {
  const [data, setData] = useState<BowlingFieldRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [results, setResults] = useState<BowlingRecommendation[] | null>(null);

  useEffect(() => {
    loadBowlingData().then((d) => {
      setData(d);
      setLoading(false);
    });
  }, []);

  const getOptions = (fieldKey: string): string[] => {
    const filters: Partial<Record<string, string>> = {};
    for (const f of FIELDS) {
      if (f.key === fieldKey) break;
      if (inputs[f.key]) filters[f.key] = inputs[f.key];
    }
    return getBowlingFilteredOptions(data, filters, fieldKey);
  };

  const handleChange = (fieldKey: string, value: string) => {
    const fieldIndex = FIELDS.findIndex((f) => f.key === fieldKey);
    const newInputs: Record<string, string> = {};
    for (let i = 0; i < FIELDS.length; i++) {
      if (i < fieldIndex && inputs[FIELDS[i].key]) {
        newInputs[FIELDS[i].key] = inputs[FIELDS[i].key];
      } else if (i === fieldIndex) {
        newInputs[FIELDS[i].key] = value;
      }
    }
    setInputs(newInputs);
    setResults(null);
  };

  const canSubmit = FIELDS.filter((f) => f.required).every(
    (f) => inputs[f.key],
  );

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";
  const { user } = useAuth(); // Import user

  const runEngine = async () => {
    const inputData = {
      batsman_style: inputs.batsman_style,
      bowler_style: inputs.bowler_style,
      ball_type: inputs.ball_type,
      shot: inputs.shot,
    };
    const recs = getBowlingRecommendations(data, inputData);
    const topRecs = recs.slice(0, 1);
    setResults(topRecs);

    if (user?.id) {
      try {
        await fetch(`${API_BASE}/api/history`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            type: "bowling",
            inputData: inputData,
            recommendationResult: topRecs,
          }),
        });
      } catch (err) {
        console.error("Failed to save history to DB:", err);
      }
    }
  };

  const reset = () => {
    setInputs({});
    setResults(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        >
          <Zap className="w-8 h-8 text-primary" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/40 bg-background/70 backdrop-blur-xl sticky top-0 z-30">
        <div className="container flex items-center justify-between h-14 px-4">
          <Link to="/batting" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
              <Gamepad2 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg text-primary font-mono">
              CrickSkill Pro
            </span>
          </Link>
        </div>
      </nav>

      <main className="container px-4 py-10 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-1">
          <Target className="w-5 h-5 text-primary" />
          <h1 className="font-display text-3xl text-primary-foreground">
            Bowling Strategy
          </h1>
        </div>
        <p className="text-muted-foreground text-sm mb-8">
          Powered by StumpLogic Pro
        </p>

        <Card className="border-border/50 bg-card mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {FIELDS.map((field, i) => {
                const prevRequired = FIELDS.slice(0, i).filter(
                  (f) => f.required,
                );
                const prevFilled = prevRequired.every((f) => inputs[f.key]);
                const isDisabled = i > 0 && !prevFilled;
                const options = isDisabled ? [] : getOptions(field.key);
                const isToggle = TOGGLE_FIELDS.includes(field.key);

                return (
                  <div key={field.key}>
                    <label className="text-sm font-display tracking-wide text-foreground mb-2 block">
                      {field.label}
                    </label>
                    {isToggle ? (
                      <ToggleGroup
                        type="single"
                        value={inputs[field.key] || ""}
                        onValueChange={(val) => {
                          if (val) handleChange(field.key, val);
                        }}
                        className="flex flex-wrap gap-2 justify-start"
                      >
                        {options.map((opt) => (
                          <ToggleGroupItem
                            key={opt}
                            value={opt}
                            disabled={isDisabled}
                            className="border border-border/50 px-4 py-2 rounded-md text-sm font-display tracking-wide data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                          >
                            {DISPLAY_LABELS[opt] || opt}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    ) : (
                      <Select
                        value={inputs[field.key] || ""}
                        onValueChange={(val) => handleChange(field.key, val)}
                        disabled={isDisabled}
                      >
                        <SelectTrigger className="w-full border-border/50">
                          <SelectValue
                            placeholder={
                              isDisabled
                                ? "Fill previous fields first"
                                : `Select ${field.label.toLowerCase()}`
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {options.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {DISPLAY_LABELS[opt] || opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-3 mt-8">
              <Button
                onClick={runEngine}
                disabled={!canSubmit}
                className="gap-2 font-display tracking-wide"
              >
                <Zap className="w-4 h-4" /> Get Counter Strategy
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={reset}
                className="text-muted-foreground gap-1"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </Button>
            </div>
          </CardContent>
        </Card>

        {results && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {results.length === 0 ? (
              <Card className="border-border/50">
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">
                    No counter-strategies found for this combination. Try
                    different inputs.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {results.map((rec, i) => (
                  <motion.div
                    key={`${rec.shot}-${rec.ball_speed}-${i}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Card
                      className={`border-border/50 ${i === 0 ? "border-primary/50 bg-primary/5" : ""}`}
                    >
                      <CardContent className="p-5 space-y-4">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="font-display text-2xl font-bold text-primary">
                              #{i + 1}
                            </span>
                            <div>
                              <h3 className="font-display text-lg font-bold">
                                Counter for {rec.shot}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                Recommended speed:{" "}
                                <span className="font-semibold text-foreground">
                                  {rec.ball_speed}
                                </span>
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Counter Variations */}
                        <div>
                          <h4 className="text-sm font-display tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
                            <Target className="w-3.5 h-3.5" /> Ball Variations
                            to Bowl
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {rec.counter_variations.map((v) => (
                              <Badge
                                key={v}
                                variant="secondary"
                                className="font-display text-xs px-3 py-1"
                              >
                                {v}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {/* Field Positions */}
                        <div>
                          <h4 className="text-sm font-display tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5" /> Recommended Field
                            Positions
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {rec.field_positions.map((f) => (
                              <Badge
                                key={f}
                                variant="outline"
                                className="font-display text-xs px-3 py-1"
                              >
                                {f}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default BowlingStrategy;
