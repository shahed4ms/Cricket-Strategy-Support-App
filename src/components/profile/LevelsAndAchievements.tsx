import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Target, Zap, Star, Shield, Award, Flame, Crown } from "lucide-react";

interface SearchRecord {
  id: string;
  module: string;
  search_data: Record<string, any>;
  created_at: string;
}

interface Achievement {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  unlocked: boolean;
}

const LEVELS = [
  { name: "Rookie", minXP: 0, maxXP: 5 },
  { name: "Club Player", minXP: 5, maxXP: 15 },
  { name: "District Star", minXP: 15, maxXP: 30 },
  { name: "State Champion", minXP: 30, maxXP: 50 },
  { name: "National Hero", minXP: 50, maxXP: 80 },
  { name: "Legend", minXP: 80, maxXP: Infinity },
];

function getLevel(totalSearches: number) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (totalSearches >= LEVELS[i].minXP) {
      return { ...LEVELS[i], index: i + 1 };
    }
  }
  return { ...LEVELS[0], index: 1 };
}

function getAchievements(history: SearchRecord[], cricketRole: string): Achievement[] {
  const batting = history.filter((h) => h.module === "batting");
  const bowling = history.filter((h) => h.module === "bowling");
  const total = history.length;
  const uniqueDays = new Set(history.map((h) => h.created_at.slice(0, 10))).size;

  return [
    {
      id: "first_search",
      label: "First Step",
      description: "Complete your first search",
      icon: <Zap className="h-5 w-5" />,
      unlocked: total >= 1,
    },
    {
      id: "batting_5",
      label: "Batting Eye",
      description: "Run 5 batting analyses",
      icon: <Target className="h-5 w-5" />,
      unlocked: batting.length >= 5,
    },
    {
      id: "bowling_5",
      label: "Wicket Taker",
      description: "Run 5 bowling analyses",
      icon: <Flame className="h-5 w-5" />,
      unlocked: bowling.length >= 5,
    },
    {
      id: "all_rounder",
      label: "All-Rounder",
      description: "Use both batting & bowling modules",
      icon: <Star className="h-5 w-5" />,
      unlocked: batting.length > 0 && bowling.length > 0,
    },
    {
      id: "dedicated",
      label: "Dedicated",
      description: "Analyze on 3 different days",
      icon: <Shield className="h-5 w-5" />,
      unlocked: uniqueDays >= 3,
    },
    {
      id: "power_user",
      label: "Power User",
      description: "Complete 25 total searches",
      icon: <Award className="h-5 w-5" />,
      unlocked: total >= 25,
    },
    {
      id: "role_set",
      label: "Identity",
      description: "Set your cricket role",
      icon: <Trophy className="h-5 w-5" />,
      unlocked: !!cricketRole,
    },
    {
      id: "legend",
      label: "Legend",
      description: "Reach 50 total searches",
      icon: <Crown className="h-5 w-5" />,
      unlocked: total >= 50,
    },
  ];
}

interface Props {
  history: SearchRecord[];
  cricketRole: string;
}

const LevelsAndAchievements = ({ history, cricketRole }: Props) => {
  const total = history.length;
  const level = getLevel(total);
  const achievements = getAchievements(history, cricketRole);
  const unlocked = achievements.filter((a) => a.unlocked).length;

  const progressPercent =
    level.maxXP === Infinity
      ? 100
      : Math.min(100, ((total - level.minXP) / (level.maxXP - level.minXP)) * 100);

  const nextLevel = LEVELS[level.index] || null;

  return (
    <div className="space-y-4">
      {/* Level Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" /> Level {level.index}: {level.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Progress value={progressPercent} className="h-3" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{total} searches</span>
            {nextLevel ? (
              <span>{nextLevel.minXP - total} more to {nextLevel.name}</span>
            ) : (
              <span className="text-primary font-semibold">Max level reached! 🏆</span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" /> Achievements
            <Badge variant="secondary" className="ml-auto text-xs">{unlocked}/{achievements.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {achievements.map((a) => (
              <div
                key={a.id}
                className={`flex items-center gap-2.5 rounded-lg border p-3 text-sm transition-colors ${
                  a.unlocked
                    ? "border-primary/30 bg-primary/5"
                    : "border-border opacity-40 grayscale"
                }`}
              >
                <div className={`shrink-0 ${a.unlocked ? "text-primary" : "text-muted-foreground"}`}>
                  {a.icon}
                </div>
                <div className="min-w-0">
                  <p className="font-medium truncate text-xs">{a.label}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{a.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LevelsAndAchievements;
