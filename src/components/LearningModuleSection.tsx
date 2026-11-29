import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  ShieldCheck,
  Atom,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Box,
  Play,
} from 'lucide-react';
import type { GameConfig, IllustrationKey } from '../config/gameConfig';
import { ChallengeIllustration } from './Illustrations';

interface LearningModuleSectionProps {
  config: GameConfig;
  onOpenStemLab: () => void;
  onStartLevel1: () => void;
}

type ChapterId = 'dalil' | 'sifat' | 'miskonsepsi' | 'aksi-stem';

const STORAGE_KEY = 'pai_khalifah_read_chapters_v1';

const CHAPTERS: {
  id: ChapterId;
  number: string;
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  illustration: IllustrationKey;
  icon: typeof BookOpen;
  theme: {
    tabActive: string;
    tabIdle: string;
    panelBg: string;
    panelBorder: string;
    kicker: string;
    accentBtn: string;
  };
}[] = [
  {
    id: 'dalil',
    number: 'Bab 1',
    shortTitle: 'Makna & Dalil',
    fullTitle: "Makna Khalifatullah Fil 'Ard & Dalil Al-Qur’an",
    subtitle: 'Memahami kedudukan manusia sebagai pengelola bumi yang amanah',
    illustration: 'quran-baqarah',
    icon: BookOpen,
    theme: {
      tabActive: 'bg-sky-600 text-white shadow-sm',
      tabIdle: 'bg-sky-50 text-sky-900 hover:bg-sky-100',
      panelBg: 'bg-gradient-to-br from-white to-sky-50/70',
      panelBorder: 'border-sky-200/80',
      kicker: 'text-sky-700',
      accentBtn: 'bg-sky-600 hover:bg-sky-700',
    },
  },
  {
    id: 'sifat',
    number: 'Bab 2',
    shortTitle: '5 Pilar Sifat',
    fullTitle: 'Lima Pilar Sifat Mulia Khalifah Fil ’Ard',
    subtitle: 'Nilai karakter yang membedakan perilaku islah dan perilaku fasad',
    illustration: 'scale-justice',
    icon: Compass,
    theme: {
      tabActive: 'bg-amber-600 text-white shadow-sm',
      tabIdle: 'bg-amber-50 text-amber-900 hover:bg-amber-100',
      panelBg: 'bg-gradient-to-br from-white to-amber-50/70',
      panelBorder: 'border-amber-200/80',
      kicker: 'text-amber-700',
      accentBtn: 'bg-amber-600 hover:bg-amber-700',
    },
  },
  {
    id: 'miskonsepsi',
    number: 'Bab 3',
    shortTitle: 'Luruskan Mitos',
    fullTitle: 'Membedakan Fakta Qur’ani & Miskonsepsi Umum',
    subtitle: 'Memahami batas kewenangan manusia terhadap alam dan lingkungan',
    illustration: 'globe-amanah',
    icon: ShieldCheck,
    theme: {
      tabActive: 'bg-emerald-700 text-white shadow-sm',
      tabIdle: 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100',
      panelBg: 'bg-gradient-to-br from-white to-emerald-50/70',
      panelBorder: 'border-emerald-200/80',
      kicker: 'text-emerald-700',
      accentBtn: 'bg-emerald-700 hover:bg-emerald-800',
    },
  },
  {
    id: 'aksi-stem',
    number: 'Bab 4',
    shortTitle: 'Aksi & STEM',
    fullTitle: 'Keteladanan Khalifah Berbasis STEM di Sekolah',
    subtitle: 'Menghubungkan iman, sains, teknologi, rekayasa, dan matematika',
    illustration: 'school-action',
    icon: Atom,
    theme: {
      tabActive: 'bg-indigo-600 text-white shadow-sm',
      tabIdle: 'bg-indigo-50 text-indigo-900 hover:bg-indigo-100',
      panelBg: 'bg-gradient-to-br from-white to-indigo-50/70',
      panelBorder: 'border-indigo-200/80',
      kicker: 'text-indigo-700',
      accentBtn: 'bg-indigo-600 hover:bg-indigo-700',
    },
  },
];

const DALIL_CARDS = [
  {
    surah: 'QS. Al-Baqarah [2]: 30',
    topic: 'Pengangkatan Manusia sebagai Khalifah',
    quote:
      '“Ingatlah ketika Tuhanmu berfirman kepada para malaikat: Sesungguhnya Aku hendak menjadikan seorang khalifah di muka bumi.”',
    takeaway:
      'Setiap manusia diberi kepercayaan dan tanggung jawab oleh Allah Swt. untuk mengelola, memakmurkan, dan merawat kehidupan di bumi.',
    cardStyle: 'bg-sky-50/80 border-sky-200',
    titleColor: 'text-sky-900',
  },
  {
    surah: "QS. Al-A'raf [7]: 56",
    topic: 'Larangan Berbuat Kerusakan (Fasad)',
    quote:
      '“Dan janganlah kamu membuat kerusakan di muka bumi, sesudah Allah memperbaikinya, dan berdoalah kepada-Nya dengan rasa takut dan harapan.”',
    takeaway:
      'Bumi diciptakan dalam keadaan tertata seimbang. Mengotori sungai, menebang liar, dan merusak fasilitas umum termasuk perilaku fasad yang dilarang.',
    cardStyle: 'bg-emerald-50/80 border-emerald-200',
    titleColor: 'text-emerald-900',
  },
  {
    surah: 'QS. Ar-Rum [30]: 41',
    topic: 'Dampak Ulah Manusia & Kesadaran Ekologis',
    quote:
      '“Telah tampak kerusakan di darat dan di laut disebabkan karena perbuatan tangan manusia, supaya Allah merasakan kepada mereka sebagian dari akibat perbuatan mereka agar mereka kembali ke jalan yang benar.”',
    takeaway:
      'Bencana polusi, banjir sampah plastik, dan krisis air adalah peringatan agar manusia segera bertobat secara ekologis dan memperbaiki pola hidupnya.',
    cardStyle: 'bg-amber-50/80 border-amber-200',
    titleColor: 'text-amber-900',
  },
  {
    surah: 'QS. Shad [38]: 26 & QS. Al-Qashash [28]: 77',
    topic: 'Menegakkan Keadilan & Keseimbangan',
    quote:
      '“...berbuat baiklah sebagaimana Allah telah berbuat baik kepadamu, dan janganlah kamu berbuat kerusakan di muka bumi.”',
    takeaway:
      'Menjadi khalifah berarti bersikap adil, tidak mengikuti hawa nafsu serakah, serta memanfaatkan karunia Allah untuk kebaikan bersama.',
    cardStyle: 'bg-indigo-50/80 border-indigo-200',
    titleColor: 'text-indigo-900',
  },
];

const FIVE_PILLARS = [
  {
    name: 'Amanah',
    meaning: 'Dapat dipercaya menjaga titipan Allah',
    example: 'Menjaga kebersihan kelas, merawat fasilitas sekolah, dan menghemat listrik serta air.',
    style: 'bg-sky-50/80 border-sky-200 text-sky-900',
  },
  {
    name: 'Adil',
    meaning: 'Menempatkan hak dan kewajiban secara proporsional',
    example: 'Tidak membuang sampah sembarangan yang merugikan warga sekolah maupun penghuni sungai.',
    style: 'bg-indigo-50/80 border-indigo-200 text-indigo-900',
  },
  {
    name: 'Islah',
    meaning: 'Aktif memperbaiki dan membawa kemaslahatan',
    example: 'Menanam pohon peneduh, memilah sampah plastik, dan menegur teman secara santun.',
    style: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
  },
  {
    name: 'Tawazun',
    meaning: 'Menjaga keseimbangan antara pemanfaatan dan pelestarian',
    example: 'Menggunakan kertas, air, dan energi listrik secukupnya tanpa sikap boros (israf).',
    style: 'bg-amber-50/80 border-amber-200 text-amber-900',
  },
  {
    name: "Rahmatan lil 'Alamin",
    meaning: 'Menebar kasih sayang bagi sesama dan seluruh makhluk',
    example: 'Menyayangi tumbuhan, tidak menyakiti hewan, dan menciptakan lingkungan belajar yang nyaman.',
    style: 'bg-orange-50/80 border-orange-200 text-orange-900',
  },
];

const STEM_LINKS = [
  {
    letter: 'S',
    pillar: 'Science (Sains)',
    desc: 'Fotosintesis pohon menyerap CO₂ harian dan mencegah penumpukan gas rumah kaca serta kekeruhan air sungai.',
    boxCls: 'bg-cyan-50/80 border-cyan-200',
    badgeCls: 'bg-cyan-700 text-white',
  },
  {
    letter: 'T',
    pillar: 'Technology (Teknologi)',
    desc: 'Panel surya atap, turbin angin, dan sensor kualitas air memantau efisiensi energi bersih di sekolah.',
    boxCls: 'bg-indigo-50/80 border-indigo-200',
    badgeCls: 'bg-indigo-600 text-white',
  },
  {
    letter: 'E',
    pillar: 'Engineering (Rekayasa)',
    desc: 'Merancang program sekolah minim plastik sekali pakai, biopori resapan, dan jadwal piket hemat energi.',
    boxCls: 'bg-amber-50/80 border-amber-200',
    badgeCls: 'bg-amber-600 text-white',
  },
  {
    letter: 'M',
    pillar: 'Mathematics (Matematika)',
    desc: 'Menghitung selisih emisi kotor terhadap daya serap pohon dan panel surya untuk mencapai Indeks Tawazun ≥ 80%.',
    boxCls: 'bg-emerald-50/80 border-emerald-200',
    badgeCls: 'bg-emerald-700 text-white',
  },
];

export function LearningModuleSection({
  config,
  onOpenStemLab,
  onStartLevel1,
}: LearningModuleSectionProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [readChapters, setReadChapters] = useState<ChapterId[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as ChapterId[];
    } catch {
      // Ignore storage errors
    }
    return ['dalil'];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readChapters));
    } catch {
      // Ignore storage errors
    }
  }, [readChapters]);

  const currentChapter = CHAPTERS[activeIndex];
  const Icon = currentChapter.icon;
  const isCurrentRead = readChapters.includes(currentChapter.id);

  const selectChapter = (idx: number) => {
    setActiveIndex(idx);
    const id = CHAPTERS[idx].id;
    setReadChapters((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const toggleReadCurrent = () => {
    const id = currentChapter.id;
    setReadChapters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const readPercent = Math.round((readChapters.length / CHAPTERS.length) * 100);

  return (
    <section aria-labelledby="modul-materi-title">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <div className="text-xs font-semibold text-teal-700">
            Modul Bacaan Materi · {config.gradeAndPhase} · {config.subject}
          </div>
          <h2 id="modul-materi-title" className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Materi Inti: {config.topic}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs text-slate-600 font-medium">
            Progres baca:{' '}
            <span className="font-mono-num font-bold text-emerald-800">
              {readChapters.length}/{CHAPTERS.length} Bab ({readPercent}%)
            </span>
          </div>
          <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-indigo-500 transition-all duration-300"
              style={{ width: `${readPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Module Card */}
      <div
        className={`rounded-2xl border p-5 sm:p-7 shadow-sm transition-colors ${currentChapter.theme.panelBg} ${currentChapter.theme.panelBorder}`}
      >
        {/* 4 Interactive Chapter Tabs */}
        <div className="flex flex-wrap gap-2 pb-5 border-b border-slate-200/70">
          {CHAPTERS.map((chap, idx) => {
            const TabIcon = chap.icon;
            const active = idx === activeIndex;
            const done = readChapters.includes(chap.id);
            return (
              <button
                key={chap.id}
                type="button"
                onClick={() => selectChapter(idx)}
                className={`min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active ? chap.theme.tabActive : chap.theme.tabIdle
                }`}
              >
                <TabIcon className="w-4 h-4 shrink-0" />
                <span>
                  {chap.number}: {chap.shortTitle}
                </span>
                {done && !active && (
                  <CheckCircle2 className="w-3.5 h-3.5 opacity-80 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Chapter Top Summary + Illustration */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-8">
            <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${currentChapter.theme.kicker}`}>
              <Icon className="w-4 h-4" />
              <span>
                {currentChapter.number} · {currentChapter.subtitle}
              </span>
            </div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 mt-1">
              {currentChapter.fullTitle}
            </h3>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              {currentChapter.id === 'dalil' && config.langkah0.coreConcept}
              {currentChapter.id === 'sifat' &&
                'Seorang khalifah tidak hanya memahami teori, tetapi juga membiasakan lima karakter utama dalam interaksi dengan Allah Swt., sesama teman, dan lingkungan sekitar.'}
              {currentChapter.id === 'miskonsepsi' &&
                'Sering muncul pemahaman keliru di masyarakat mengenai arti khalifah dan batas pemanfaatan alam. Cermati perbandingan berikut agar tidak keliru saat menjawab tantangan.'}
              {currentChapter.id === 'aksi-stem' &&
                'Nilai Khalifatullah Fil ’Ard dapat dibuktikan secara ilmiah dan terukur melalui metode STEM (Sains, Teknologi, Rekayasa, Matematika) di lingkungan SMP Negeri 1 Jombang.'}
            </p>
          </div>
          <div className="lg:col-span-4">
            <ChallengeIllustration
              type={currentChapter.illustration}
              className="w-full h-32 object-contain"
            />
          </div>
        </div>

        {/* Chapter Body Content */}
        <div className="mt-6">
          {/* BAB 1: DALIL & MAKNA */}
          {currentChapter.id === 'dalil' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-white/90 border border-sky-200 text-sm text-slate-700 leading-relaxed">
                <strong className="text-sky-900">Pengertian Bahasa & Istilah:</strong> Kata{' '}
                <em>khalifah</em> berasal dari bahasa Arab yang berarti wakil, penerus, atau
                pemimpin yang diberi wewenang. Sedangkan <em>fil ’ard</em> berarti di muka bumi.
                Jadi, <strong>Khalifatullah Fil ’Ard</strong> adalah amanah Allah Swt. kepada
                manusia untuk memakmurkan, menjaga keseimbangan, dan menebarkan keadilan di bumi
                serta mempertanggungjawabkannya di hadapan Allah.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {DALIL_CARDS.map((d) => (
                  <div key={d.surah} className={`p-4 rounded-xl border ${d.cardStyle} space-y-2`}>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className={d.titleColor}>{d.surah}</span>
                      <span className="text-slate-500">{d.topic}</span>
                    </div>
                    <blockquote className="text-sm italic text-slate-800 leading-relaxed">
                      {d.quote}
                    </blockquote>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pt-1 border-t border-slate-200/70">
                      <strong className="text-slate-900">Inti Pelajaran:</strong> {d.takeaway}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BAB 2: 5 PILAR SIFAT */}
          {currentChapter.id === 'sifat' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {FIVE_PILLARS.map((item) => (
                  <div
                    key={item.name}
                    className={`p-4 rounded-xl border flex flex-col justify-between gap-2 ${item.style}`}
                  >
                    <div>
                      <div className="text-base font-bold">{item.name}</div>
                      <div className="text-xs font-medium opacity-90 mt-0.5">{item.meaning}</div>
                    </div>
                    <div className="text-xs text-slate-700 pt-2 border-t border-slate-200/70 leading-relaxed">
                      <strong>Contoh:</strong> {item.example}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-white/90 border border-amber-200 text-sm text-slate-700">
                <strong className="text-amber-900">Perbandingan Penting — Islah vs Fasad:</strong>{' '}
                <em>Islah</em> adalah usaha aktif memperbaiki dan memelihara kebaikan (seperti
                hemat listrik dan menanam pohon), sedangkan <em>Fasad</em> adalah segala perbuatan
                yang merusak tatanan alam maupun sosial (seperti membuang plastik ke selokan atau
                melakukan perundungan).
              </div>
            </div>
          )}

          {/* BAB 3: MISKONSEPSI */}
          {currentChapter.id === 'miskonsepsi' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {config.langkah0.misconceptions.map((m, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-white/95 border border-emerald-200/90 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-rose-700">
                      Anggapan Keliru {idx + 1}
                    </div>
                    <p className="text-sm font-medium text-slate-900 mt-1 leading-snug">
                      “{m.myth}”
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-xs font-bold text-emerald-700">Pelurusan Qur’ani</div>
                    <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                      {m.correction}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* BAB 4: AKSI NYATA & STEM */}
          {currentChapter.id === 'aksi-stem' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {STEM_LINKS.map((item) => (
                  <div
                    key={item.letter}
                    className={`p-4 rounded-xl border space-y-2 ${item.boxCls}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-7 h-7 rounded-lg font-mono-num text-xs font-bold flex items-center justify-center shrink-0 ${item.badgeCls}`}
                      >
                        {item.letter}
                      </span>
                      <span className="text-sm font-bold text-slate-900">{item.pillar}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-white/95 border border-indigo-200 flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm text-slate-700 max-w-2xl">
                  <strong className="text-indigo-900">Siap Membuktikan Secara Nyata?</strong> Kamu
                  dapat mempraktikkan prinsip <em>tawazun</em> pada simulasi 3D Ekosistem Sekolah
                  Hijau atau langsung menguji pemahamanmu melalui 4 level tantangan berpoin.
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onOpenStemLab}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-sky-300 bg-sky-50 text-sky-900 text-xs font-semibold hover:bg-sky-100 transition-colors whitespace-nowrap"
                  >
                    <Box className="w-3.5 h-3.5 text-sky-700" />
                    <span>Eksplorasi Lab STEM 3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={onStartLevel1}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Uji Pemahaman Level 1</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Chapter Navigation */}
        <div className="mt-6 pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={toggleReadCurrent}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
              isCurrentRead
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isCurrentRead ? 'Sudah Dibaca & Dipahami' : 'Tandai Sudah Dibaca'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => selectChapter(activeIndex - 1)}
              className="min-h-[40px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Bab Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={activeIndex === CHAPTERS.length - 1}
              onClick={() => selectChapter(activeIndex + 1)}
              className={`min-h-[40px] inline-flex items-center gap-1 px-4 py-2 rounded-xl text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap ${currentChapter.theme.accentBtn}`}
            >
              <span>Bab Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
