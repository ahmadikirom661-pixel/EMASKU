import { jsPDF } from 'jspdf';
import type { BadgeConfig, GameConfig } from '../config/gameConfig';
import type { StemExperimentRecord } from './stemModel';

export interface StemWorksheetPdf {
  independentVar: string;
  dependentVar: string;
  engineeringDesign: string;
  conclusion: string;
}

export interface AnswerRecord {
  questionId: string;
  levelId: number;
  concept: string;
  prompt: string;
  userAnswerSummary: string;
  correctAnswerSummary: string;
  explanation: string;
  isCorrect: boolean;
  pointsEarned: number;
  hintsUsed: number;
}

export interface LevelProgressRecord {
  levelId: number;
  passed: boolean;
  stars: number; // 0..3
  correctCount: number;
  totalCount: number;
  bestAccuracy: number;
}

export interface PdfReportInput {
  config: GameConfig;
  studentName: string;
  studentClass: string;
  studentAbsent: string;
  totalScore: number;
  maxStreak: number;
  unlockedBadges: BadgeConfig[];
  levelProgress: Record<number, LevelProgressRecord>;
  answerHistory: AnswerRecord[];
  stemExperiments?: StemExperimentRecord[];
  stemWorksheet?: StemWorksheetPdf;
}

export function downloadStudentPdfReport(data: PdfReportInput) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxTextWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const addWrappedText = (
    text: string,
    x: number,
    fontSize = 10,
    fontStyle: 'normal' | 'bold' = 'normal',
    color: [number, number, number] = [30, 41, 35],
    width = maxTextWidth
  ) => {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, width) as string[];
    const lineHeight = fontSize * 0.45 + 1.2;
    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      doc.text(line, x, y);
      y += lineHeight;
    }
  };

  // Header Banner
  doc.setFillColor(4, 120, 87);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('LAPORAN HASIL BELAJAR GAMIFIKASI PAI', margin, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `${data.config.schoolName} | ${data.config.gradeAndPhase} | Topik: ${data.config.topic}`,
    margin,
    20
  );

  y = 38;

  // Identitas Siswa
  doc.setDrawColor(210, 224, 215);
  doc.setFillColor(246, 250, 247);
  doc.roundedRect(margin, y - 5, maxTextWidth, 26, 2, 2, 'FD');

  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(19, 33, 26);
  doc.text(`Nama Siswa : ${data.studentName || '-'}`, margin + 4, y + 2);
  doc.text(`Kelas / Absen : ${data.studentClass || '-'} / No. ${data.studentAbsent || '-'}`, margin + 4, y + 9);
  doc.text(`Tanggal Cetak : ${dateStr}`, margin + 4, y + 16);

  doc.text(`Skor Total : ${data.totalScore} poin`, pageWidth - margin - 52, y + 2);
  doc.text(`Streak Terbaik : ${data.maxStreak}x`, pageWidth - margin - 52, y + 9);
  doc.text(`Lencana : ${data.unlockedBadges.length}/${data.config.badges.length}`, pageWidth - margin - 52, y + 16);

  y += 30;

  // Ringkasan per Level
  addWrappedText('1. Ringkasan Capaian Per Level', margin, 12, 'bold', [4, 120, 87]);
  y += 1;

  for (const level of data.config.levels) {
    const prog = data.levelProgress[level.id];
    const statusText = prog?.passed
      ? `LULUS (${prog.correctCount}/${prog.totalCount} benar, ${prog.bestAccuracy}%, ${prog.stars} bintang)`
      : prog
      ? `BELUM TUNTAS (${prog.correctCount}/${prog.totalCount} benar, ${prog.bestAccuracy}%)`
      : 'BELUM DIMAINKAN';

    addWrappedText(
      `Level ${level.id}: ${level.title} — ${statusText}`,
      margin + 2,
      10,
      'normal',
      [30, 41, 35]
    );
  }

  y += 4;

  // Lencana
  addWrappedText('2. Lencana yang Diraih', margin, 12, 'bold', [4, 120, 87]);
  y += 1;
  if (data.unlockedBadges.length === 0) {
    addWrappedText('- Belum ada lencana yang terbuka.', margin + 2, 10, 'normal', [90, 102, 95]);
  } else {
    for (const b of data.unlockedBadges) {
      addWrappedText(`• ${b.title}: ${b.description}`, margin + 2, 10, 'normal', [30, 41, 35]);
    }
  }

  y += 4;

  // Rekap Penguasaan Konsep
  addWrappedText('3. Rekomendasi Penguatan Konsep', margin, 12, 'bold', [4, 120, 87]);
  y += 1;

  const conceptStats: Record<string, { correct: number; total: number }> = {};
  for (const ans of data.answerHistory) {
    if (!conceptStats[ans.concept]) {
      conceptStats[ans.concept] = { correct: 0, total: 0 };
    }
    conceptStats[ans.concept].total += 1;
    if (ans.isCorrect) conceptStats[ans.concept].correct += 1;
  }

  const weakConcepts = Object.entries(conceptStats)
    .filter(([, s]) => s.correct / s.total < 0.7)
    .map(([name]) => name);

  if (data.answerHistory.length === 0) {
    addWrappedText('- Belum ada riwayat jawaban tercatat.', margin + 2, 10, 'normal', [90, 102, 95]);
  } else if (weakConcepts.length === 0) {
    addWrappedText(
      'Sangat baik! Seluruh konsep Khalifatullah Fil Ard telah dikuasai dengan akurasi tinggi.',
      margin + 2,
      10,
      'normal',
      [4, 120, 87]
    );
  } else {
    addWrappedText(
      `Konsep yang disarankan untuk diulang: ${weakConcepts.join(', ')}.`,
      margin + 2,
      10,
      'normal',
      [180, 83, 9]
    );
  }

  y += 4;

  // Daftar Soal yang Salah & Pembahasannya
  const wrongAnswers = data.answerHistory.filter((item) => !item.isCorrect);
  addWrappedText(
    `4. Catatan Evaluasi Soal (${wrongAnswers.length} soal perlu dicermati)`,
    margin,
    12,
    'bold',
    [4, 120, 87]
  );
  y += 1;

  if (wrongAnswers.length === 0) {
    addWrappedText(
      'Tidak ada jawaban salah yang tercatat pada percobaan terakhir. Pertahankan ketelitian dan keteladananmu!',
      margin + 2,
      10,
      'normal',
      [30, 41, 35]
    );
  } else {
    wrongAnswers.forEach((item, idx) => {
      ensureSpace(22);
      addWrappedText(
        `${idx + 1}. [Level ${item.levelId} · ${item.concept}] ${item.prompt}`,
        margin + 2,
        9.5,
        'bold',
        [30, 41, 35]
      );
      addWrappedText(
        `   Jawabanmu: ${item.userAnswerSummary} | Kunci: ${item.correctAnswerSummary}`,
        margin + 2,
        9,
        'normal',
        [185, 28, 28]
      );
      addWrappedText(`   Pembahasan: ${item.explanation}`, margin + 2, 9, 'normal', [55, 65, 81]);
      y += 2;
    });
  }

  // Section 5: Lab STEM 3D & Rancangan Solusi
  if (
    (data.stemExperiments && data.stemExperiments.length > 0) ||
    data.stemWorksheet?.engineeringDesign ||
    data.stemWorksheet?.conclusion
  ) {
    y += 4;
    addWrappedText(
      '5. Rekam Data Lab STEM 3D (Data Simulasi) & Rancangan Solusi',
      margin,
      12,
      'bold',
      [4, 120, 87]
    );
    y += 1;

    if (data.stemExperiments && data.stemExperiments.length > 0) {
      data.stemExperiments.forEach((exp) => {
        ensureSpace(10);
        addWrappedText(
          `Uji #${exp.trialNumber}: Plastik ${exp.inputs.plasticPerWeek} bks | Pohon ${exp.inputs.treeCount} | Panel Surya ${exp.inputs.solarAdoptionPct}% | Hemat Energi ${exp.inputs.energySavingPct}% -> CO2 Bersih ${exp.outputs.netEmissionKg} kg/hari | Indeks Tawazun ${exp.outputs.sustainabilityIndex}% (${exp.outputs.statusLabel})`,
          margin + 2,
          9,
          'normal',
          [30, 41, 35]
        );
      });
      y += 2;
    }

    if (data.stemWorksheet) {
      if (data.stemWorksheet.independentVar) {
        addWrappedText(
          `Variabel Bebas: ${data.stemWorksheet.independentVar}`,
          margin + 2,
          9.5,
          'normal'
        );
      }
      if (data.stemWorksheet.dependentVar) {
        addWrappedText(
          `Variabel Terikat: ${data.stemWorksheet.dependentVar}`,
          margin + 2,
          9.5,
          'normal'
        );
      }
      if (data.stemWorksheet.engineeringDesign) {
        addWrappedText(
          `Rancangan Solusi Sekolah: ${data.stemWorksheet.engineeringDesign}`,
          margin + 2,
          9.5,
          'normal'
        );
      }
      if (data.stemWorksheet.conclusion) {
        addWrappedText(
          `Kesimpulan STEM & Khalifah: ${data.stemWorksheet.conclusion}`,
          margin + 2,
          9.5,
          'normal'
        );
      }
    }
  }

  const safeTopic = data.config.topic.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  const safeName = (data.studentName || 'Siswa')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  doc.save(`Hasil_${safeTopic}_${safeName}.pdf`);
}
