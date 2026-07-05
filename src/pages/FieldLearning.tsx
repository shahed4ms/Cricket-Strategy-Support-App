import { Link } from "react-router-dom";
import { MapPin, Gamepad2 } from "lucide-react";
import CricketFieldDiagram from "@/components/CricketFieldDiagram";

const FieldLearning = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b border-border/40 bg-background/70 backdrop-blur-xl sticky top-0 z-30">
        <div className="container flex items-center h-14 px-4">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
              <Gamepad2 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg text-primary font-mono">CrickSkill Pro</span>
          </Link>
        </div>
      </nav>

      <main className="container px-4 py-10 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-1">
          <MapPin className="w-5 h-5 text-primary" />
          <h1 className="font-display text-3xl text-primary-foreground">Field Placement Lab</h1>
        </div>
        <p className="text-muted-foreground text-sm mb-8">
          Drag fielders around and see live coverage analysis for every shot type
        </p>

        <CricketFieldDiagram />
      </main>
    </div>
  );
};

export default FieldLearning;