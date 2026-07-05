import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface SearchRecord {
  id: string;
  module: string;
  search_data: Record<string, any>;
  created_at: string;
}

interface ReportData {
  playerName: string;
  cricketRole: string;
  bowlingType: string;
  history: SearchRecord[];
}

export function generatePlayerReport(data: ReportData) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  const batting = data.history.filter((h) => h.module === "batting");
  const bowling = data.history.filter((h) => h.module === "bowling");

  // Determine date range
  const dates = data.history.map((h) => new Date(h.created_at));
  const minDate = dates.length ? new Date(Math.min(...dates.map((d) => d.getTime()))) : new Date();
  const maxDate = dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : new Date();
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  // Title
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("PLAYER REPORT", pageWidth / 2, 25, { align: "center" });

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(`Player name: ${data.playerName}`, 14, 40);
  doc.text(`Role: ${(data.cricketRole || "N/A").replace(/_/g, " ")}${data.bowlingType ? ` (${data.bowlingType.replace(/_/g, " ")})` : ""}`, 14, 48);
  doc.text(`Cycle: ${fmt(minDate)} – ${fmt(maxDate)}`, 14, 56);

  let y = 68;

  // ─── BATTING SECTION ───
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Batting", 14, y);
  y += 8;

  if (batting.length > 0) {
    // Summary
    const bowlerTypes = [...new Set(batting.map((b) => b.search_data.bowler_style).filter(Boolean))];
    const variations = [...new Set(batting.map((b) => b.search_data.ball_variation).filter(Boolean))];

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Bowlers concentrated: ${bowlerTypes.map((t) => String(t).replace(/_/g, " ")).join(", ") || "N/A"}`, 14, y);
    y += 6;
    doc.text(`Balls concentrated: ${variations.join(", ") || "N/A"}`, 14, y);
    y += 10;

    // Improvement chart (frequency bar chart)
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Improvement Chart", 14, y);
    y += 8;

    const shotCounts: Record<string, number> = {};
    batting.forEach((b) => {
      const shot = b.search_data.top_shot;
      if (shot) shotCounts[shot] = (shotCounts[shot] || 0) + 1;
    });
    const shots = Object.entries(shotCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxCount = Math.max(...shots.map(([, c]) => c), 1);

    shots.forEach(([shot, count]) => {
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text(shot, 14, y + 3);
      const barWidth = ((pageWidth - 80) * count) / maxCount;
      doc.setFillColor(34, 197, 94);
      doc.rect(70, y - 2, barWidth, 6, "F");
      doc.text(String(count), 72 + barWidth, y + 3);
      y += 10;
    });

    y += 5;

    // Batting History Table
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Batting History", 14, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      head: [["Date", "Bowler Style", "Ball Type", "Variation", "Speed", "Best Shot"]],
      body: batting.map((b) => [
        new Date(b.created_at).toLocaleDateString(),
        String(b.search_data.bowler_style || "").replace(/_/g, " "),
        String(b.search_data.ball_type || ""),
        String(b.search_data.ball_variation || ""),
        String(b.search_data.ball_speed || ""),
        String(b.search_data.top_shot || ""),
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [34, 197, 94] },
    });

    y = (doc as any).lastAutoTable.finalY + 10;
  } else {
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("No batting history recorded.", 14, y);
    y += 12;
  }

  // ─── BOWLING SECTION ───
  if (y > 240) { doc.addPage(); y = 20; }

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Bowling", 14, y);
  y += 8;

  if (bowling.length > 0) {
    const shotTypes = [...new Set(bowling.map((b) => b.search_data.shot_type).filter(Boolean))];
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Shots concentrated: ${shotTypes.join(", ") || "N/A"}`, 14, y);
    y += 10;

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Bowling History", 14, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      head: [["Date", "Shot Type", "Bowler", "Variation", "Speed", "Field Set"]],
      body: bowling.map((b) => [
        new Date(b.created_at).toLocaleDateString(),
        String(b.search_data.shot_type || ""),
        String(b.search_data.bowler_style || ""),
        String(b.search_data.ball_variation || ""),
        String(b.search_data.ball_speed || ""),
        String(b.search_data.field_set || ""),
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [59, 130, 246] },
    });
  } else {
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("No bowling history recorded.", 14, y);
  }

  doc.save(`${data.playerName.replace(/\s+/g, "_")}_Report.pdf`);
}
