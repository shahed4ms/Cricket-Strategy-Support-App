import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  LogOut,
  User,
  Mail,
  Phone,
  Calendar,
  Download,
  Trash2,
  Gamepad2,
} from "lucide-react";
import { generatePlayerReport } from "@/lib/pdfReport";

interface SearchRecord {
  id: string;
  module: string;
  search_data: Record<string, any>;
  created_at: string;
}

const CRICKET_ROLES = [
  { value: "batsman", label: "Batsman" },
  { value: "bowler", label: "Bowler" },
  { value: "all_rounder", label: "All-Rounder" },
];

const BOWLING_TYPES = [
  { value: "fast", label: "Fast Bowler" },
  { value: "off_spin", label: "Off Spin" },
  { value: "leg_spin", label: "Leg Spin" },
];

const Profile = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cricketRole, setCricketRole] = useState("");
  const [bowlingType, setBowlingType] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [history, setHistory] = useState<SearchRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchHistory();
    }
  }, [user]);

  const fetchProfile = async () => {
    setLoading(true);
    // Local storage mock for fetching profile
    const profilesStr = localStorage.getItem("crickskill_profiles");
    const profiles = profilesStr ? JSON.parse(profilesStr) : {};
    const data = profiles[user!.id];

    if (data) {
      setPlayerName(data.player_name || "");
      setEmail(data.email || user!.email || "");
      setPhone(data.phone_number || "");
      setCricketRole((data as any).cricket_role || "");
      setBowlingType((data as any).bowling_type || "");
      setCreatedAt(data.created_at || new Date().toISOString());
    } else {
      setPlayerName(user!.user_metadata?.player_name || "");
      setEmail(user!.email || "");
      setCreatedAt(new Date().toISOString());
    }
    setLoading(false);
  };

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/history/${user!.id}`);
      const backendData = await res.json();
      if (backendData.success) {
        const mappedHistory = backendData.history.map((h: any) => ({
          id: h.id,
          module: h.type,
          search_data: h.inputData,
          created_at: h.created_at,
        }));
        setHistory(mappedHistory);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
    setHistoryLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const profilesStr = localStorage.getItem("crickskill_profiles");
      const profiles = profilesStr ? JSON.parse(profilesStr) : {};

      profiles[user!.id] = {
        ...profiles[user!.id],
        user_id: user!.id,
        player_name: playerName,
        email,
        phone_number: phone,
        cricket_role: cricketRole || null,
        bowling_type: bowlingType || null,
        created_at: createdAt || new Date().toISOString(),
      };

      localStorage.setItem("crickskill_profiles", JSON.stringify(profiles));
      toast({ title: "Saved!", description: "Your profile has been updated." });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save profile.",
        variant: "destructive",
      });
    }
    setSaving(false);
  };

  const deleteHistory = async (id: string) => {
    try {
      await fetch(`${API_BASE}/api/history/${id}`, { method: "DELETE" });
      setHistory((h) => h.filter((r) => r.id !== id));
      toast({ title: "Deleted", description: "History entry removed." });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to delete history.",
        variant: "destructive",
      });
    }
  };

  const handleExportPDF = () => {
    generatePlayerReport({
      playerName: playerName || "Player",
      cricketRole,
      bowlingType,
      history,
    });
    toast({ title: "Exported!", description: "PDF report downloaded." });
  };

  const initials = playerName
    ? playerName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : (email?.[0] || "?").toUpperCase();

  const showBowlingType =
    cricketRole === "bowler" || cricketRole === "all_rounder";

  const battingHistory = history.filter((h) => h.module === "batting");
  const bowlingHistory = history.filter((h) => h.module === "bowling");

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/40 bg-background/70 backdrop-blur-xl sticky top-0 z-30">
        <div className="container flex items-center justify-between h-14 px-4">
          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center">
              <Gamepad2 className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="text-lg text-primary font-mono">
              CrickSkill Pro
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={signOut}
            className="text-muted-foreground"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </nav>

      <div className="container max-w-2xl px-4 py-10 space-y-6">
        {/* Avatar + Name */}
        <div className="flex flex-col items-center gap-3">
          <Avatar className="h-20 w-20 text-2xl border-2 border-primary">
            <AvatarFallback className="bg-primary/10 text-primary font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <h1 className="font-display text-2xl font-bold text-primary">
            {playerName || "Set Your Name"}
          </h1>
          {cricketRole && (
            <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-display tracking-wide uppercase">
              {cricketRole.replace("_", " ")}
              {showBowlingType && bowlingType
                ? ` • ${bowlingType.replace("_", " ")}`
                : ""}
            </span>
          )}
          {createdAt && (
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Joined{" "}
              {new Date(createdAt).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </p>
          )}
        </div>

        <Separator />

        <Tabs defaultValue="details">
          <TabsList className="w-full">
            <TabsTrigger value="details" className="flex-1">
              Details
            </TabsTrigger>
            <TabsTrigger value="history" className="flex-1">
              History ({history.length})
            </TabsTrigger>
          </TabsList>

          {/* DETAILS TAB */}
          <TabsContent value="details">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Player Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" /> Player Name
                  </Label>
                  <Input
                    placeholder="Your name"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </Label>
                  <Input
                    type="email"
                    placeholder="email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5" /> Phone
                  </Label>
                  <Input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Cricket Role</Label>
                  <Select value={cricketRole} onValueChange={setCricketRole}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {CRICKET_ROLES.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {showBowlingType && (
                  <div className="space-y-2">
                    <Label>Bowling Type</Label>
                    <Select value={bowlingType} onValueChange={setBowlingType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select bowling type" />
                      </SelectTrigger>
                      <SelectContent>
                        {BOWLING_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <Button
                  className="w-full"
                  onClick={handleSave}
                  disabled={saving || loading}
                >
                  <Save className="h-4 w-4 mr-2" />{" "}
                  {saving ? "Saving…" : "Save Profile"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* HISTORY TAB */}
          <TabsContent value="history">
            <Card>
              <CardHeader className="pb-4 flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Search History</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportPDF}
                  disabled={history.length === 0}
                >
                  <Download className="h-4 w-4 mr-1" /> Export PDF
                </Button>
              </CardHeader>
              <CardContent>
                {history.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-8">
                    No search history yet. Use Batting or Bowling modules to
                    build your history.
                  </p>
                ) : (
                  <div className="space-y-6">
                    {/* Batting History */}
                    {battingHistory.length > 0 && (
                      <div>
                        <h3 className="font-display text-sm font-bold mb-3 text-primary">
                          BATTING SEARCHES
                        </h3>
                        <div className="space-y-2">
                          {battingHistory.map((h) => (
                            <div
                              key={h.id}
                              className="flex items-start justify-between border border-border rounded-lg p-3 text-sm"
                            >
                              <div className="space-y-1">
                                <p className="text-xs text-muted-foreground">
                                  {new Date(h.created_at).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    },
                                  )}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {Object.entries(h.search_data)
                                    .filter(([, v]) => v)
                                    .map(([k, v]) => (
                                      <span
                                        key={k}
                                        className="text-xs bg-muted px-2 py-0.5 rounded-full"
                                      >
                                        {String(v).replace(/_/g, " ")}
                                      </span>
                                    ))}
                                </div>
                                {h.search_data.top_shot && (
                                  <p className="text-xs text-primary font-medium">
                                    Best: {h.search_data.top_shot} (
                                    {h.search_data.confidence}%)
                                  </p>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 shrink-0"
                                onClick={() => deleteHistory(h.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Bowling History */}
                    {bowlingHistory.length > 0 && (
                      <div>
                        <h3 className="font-display text-sm font-bold mb-3 text-primary">
                          BOWLING SEARCHES
                        </h3>
                        <div className="space-y-2">
                          {bowlingHistory.map((h) => (
                            <div
                              key={h.id}
                              className="flex items-start justify-between border border-border rounded-lg p-3 text-sm"
                            >
                              <div className="space-y-1">
                                <p className="text-xs text-muted-foreground">
                                  {new Date(h.created_at).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    },
                                  )}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {Object.entries(h.search_data)
                                    .filter(([, v]) => v)
                                    .map(([k, v]) => (
                                      <span
                                        key={k}
                                        className="text-xs bg-muted px-2 py-0.5 rounded-full"
                                      >
                                        {String(v).replace(/_/g, " ")}
                                      </span>
                                    ))}
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 shrink-0"
                                onClick={() => deleteHistory(h.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Profile;
