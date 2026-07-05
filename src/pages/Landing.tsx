import { motion } from "framer-motion";
import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Swords, Target, MapPin, BarChart3, ChevronRight, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const Landing = () => {
  const { session, loading } = useAuth();

  if (!loading && session) {
    return <Navigate to="/batting" replace />;
  }

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-border/40 bg-background/70 backdrop-blur-xl">
        <div className="container flex items-center justify-between h-14 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
              <Swords className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display text-lg text-foreground">
              CrickSkill Pro
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/auth">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground text-sm">
                Log in
              </Button>
            </Link>
            <Link to="/auth?signup=true">
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 text-sm">
                Get started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex items-center min-h-screen pt-14">
        <div className="absolute inset-0">
          <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-primary/[0.04] blur-[100px]" />
          <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] rounded-full bg-secondary/[0.03] blur-[80px]" />
        </div>

        <div className="relative z-10 container px-4">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="inline-flex items-center gap-2 bg-muted/60 border border-border/50 rounded-full px-3 py-1 mb-8">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-xs text-muted-foreground tracking-wide">Built for serious players</span>
              </div>

              <h1 className="font-display text-6xl md:text-8xl lg:text-[7rem] leading-[0.9] mb-6">
                Your Cricket.
                <br />
                <span className="text-primary">Sharpened.</span>
              </h1>

              <p className="text-muted-foreground text-base md:text-lg max-w-lg mb-10 leading-relaxed">
                Data-driven shot recommendations, bowling counter-strategies, 
                and field placement analysis — built by cricket nerds, for cricket nerds.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap gap-3"
            >
              <Link to="/auth?signup=true">
                <Button size="lg" className="h-12 px-8 text-sm font-medium gap-2">
                  Start training <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline" className="h-12 px-8 text-sm font-medium border-border/60 hover:bg-muted/50">
                  See what's inside
                </Button>
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-28 border-t border-border/30">
        <div className="container px-4">
          <div className="max-w-md mb-16">
            <h2 className="font-display text-4xl md:text-5xl mb-3">
              Four modules.<br />Zero guesswork.
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Each module is designed around real match data, not random tips from the internet.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-px bg-border/30 rounded-xl overflow-hidden border border-border/30">
            {[
              {
                icon: Swords,
                title: "Batting Strategy",
                desc: "Get shot recommendations based on delivery type, speed, and spin — ranked by a confidence score from real match data.",
                highlight: true,
              },
              {
                icon: Target,
                title: "Bowling Strategy",
                desc: "Counter any batting approach with optimal ball variations and field placements based on batsman weaknesses.",
                highlight: false,
              },
              {
                icon: MapPin,
                title: "Field Placement Lab",
                desc: "Interactive field diagram with drag-to-rearrange positions. See live coverage analysis for every shot type.",
                highlight: false,
              },
              {
                icon: BarChart3,
                title: "Progress & Reports",
                desc: "Your complete training history, exportable as a formatted PDF report with shot frequency breakdowns.",
                highlight: true,
              },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className={`p-8 md:p-10 ${f.highlight ? "bg-card" : "bg-card/50"}`}
              >
                <f.icon className="w-5 h-5 text-primary mb-5" />
                <h3 className="font-display text-2xl mb-2 text-foreground">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-28 border-t border-border/30">
        <div className="container px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-display text-4xl md:text-6xl mb-5">
              Ready to level up?
            </h2>
            <p className="text-muted-foreground mb-10 max-w-md mx-auto leading-relaxed">
              Free to start. No credit card. Just you and better cricket decisions.
            </p>
            <Link to="/auth?signup=true">
              <Button size="lg" className="h-12 px-10 text-sm font-medium gap-2">
                Create your account <ArrowUpRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-8">
        <div className="container px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-primary/20 flex items-center justify-center">
              <Swords className="w-3 h-3 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">CrickSkill Pro</span>
          </div>
          <p className="text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} CrickSkill Pro · Made with late nights and too much chai
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
