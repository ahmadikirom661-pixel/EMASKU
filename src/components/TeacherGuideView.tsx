import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, RotateCcw, Save, BookOpen, Sliders, ListChecks } from 'lucide-react';
import type { GameConfig, ChallengeItem } from '../config/gameConfig';
import { exportStandaloneHtml } from '../utils/standaloneHtmlExport';

interface TeacherGuideViewProps {
  config: GameConfig;
  onUpdateConfig: (next: GameConfig) => void;
  onResetDefaultConfig: () => void;
}

export function TeacherGuideView({
  config,
  onUpdateConfig,
  onResetDefaultConfig,
}: TeacherGuideViewProps) {
  const [activeTab, setActiveTab] = useState<'langkah0' | 'panduan' | 'editor'>('langkah0');
  const [draftConfig, setDraftConfig] = useState<GameConfig>(config);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraftConfig(config);
  }, [config]);

  const handleRuleChange = (field: 'basePoints' | 'startingLives' | 'passingPercent', val: number) => {
    setDraftConfig((prev) => ({
      ...prev,
      rules: {
        ...prev.rules,
        [field]: val,
      },
    }));
  };

  const handleQuestionEdit = (id: string, field: keyof ChallengeItem, val: string) => {
    setDraftConfig((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) => (c.id === id ? { ...c, [field]: val } : c)),
    }));
  };

  const handleSaveChanges = () => {
    onUpdateConfig(draftConfig);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header Summary */}
      <div className="bg-gradient-to-r from-white via-emerald-50/40 to-sky-50/60 border border-emerald-200/70 rounded-2xl p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-teal-700">
              Dokumen Perencanaan & Kendali Guru · {config.schoolName}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Langkah 0, Checklist Keilmuan & Editor Soal
            </h1>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              Halaman ini disusun khusus untuk guru PAI agar dapat meninjau akurasi keilmuan,
              menyesuaikan soal maupun aturan poin, dan mengekspor media ini menjadi satu file HTML
              mandiri bila ingin dibagikan secara luring.
            </p>
          </div>
          <button
            type="button"
            onClick={() => exportStandaloneHtml(config)}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold hover:from-emerald-700 hover:to-teal-700 transition-colors whitespace-nowrap shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Versi 1 File HTML</span>
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200/70 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab('langkah0')}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'langkah0'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Langkah 0 & Checklist</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('panduan')}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'panduan'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'bg-sky-50 text-sky-900 hover:bg-sky-100'
            }`}
          >
            <ListChecks className="w-4 h-4" />
            <span>Panduan Mengajar di Kelas</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('editor')}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'editor'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Edit Aturan & Bank Soal</span>
          </button>
        </div>
      </div>

      {/* TAB 1: LANGKAH 0 & CHECKLIST */}
      {activeTab === 'langkah0' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-emerald-950/10 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-slate-900">1. Konsep Inti Topik</h2>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                {config.langkah0.coreConcept}
              </p>

              <h3 className="text-base font-bold text-slate-900 mt-6">
                2. Miskonsepsi Umum Siswa SMP & Pelurusannya
              </h3>
              <div className="mt-3 space-y-3">
                {config.langkah0.misconceptions.map((m, i) => (
                  <div key={i} className="p-4 rounded-xl bg-gradient-to-r from-rose-50/60 to-emerald-50/50 border border-slate-200">
                    <div className="text-sm font-semibold text-rose-800">
                      Miskonsepsi {i + 1}: {m.myth}
                    </div>
                    <div className="text-sm text-slate-700 mt-1">
                      <span className="font-semibold text-emerald-800">Pelurusan: </span>
                      {m.correction}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-sky-200/80 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-slate-900">
                3. Pemetaan Konsep & Mekanik Tiap Level
              </h2>
              <div className="mt-3 divide-y divide-slate-100">
                {config.levels.map((lvl) => (
                  <div key={lvl.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="font-semibold text-sm text-slate-900">
                      Level {lvl.id}: {lvl.title}
                    </div>
                    <div className="text-xs text-sky-700 font-medium mt-0.5">{lvl.conceptFocus}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Mekanik: {lvl.mechanicsSummary} · Ambang lulus: {lvl.passingPercent}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-gradient-to-br from-white to-emerald-50/60 border border-emerald-200/80 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-slate-900">Checklist Kualitas Keilmuan</h2>
              <ul className="mt-4 space-y-3">
                {config.qualityChecklist.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-white to-amber-50/50 border border-amber-200/80 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-slate-900">Sumber Rujukan</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 list-disc pl-5">
                {config.langkah0.references.map((ref, idx) => (
                  <li key={idx}>{ref}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PANDUAN GURU */}
      {activeTab === 'panduan' && (
        <div className="bg-white border border-emerald-950/10 rounded-2xl p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-900">
            Panduan Penggunaan di Kelas (± 40 Menit)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200">
              <div className="text-sm font-bold text-sky-800">1. Persiapan (5 Menit)</div>
              <p className="text-sm text-slate-700 mt-1.5">
                Siswa membuka media ini melalui tautan aplikasi atau file HTML mandiri di gawai/laptop
                masing-masing, lalu mengisi Nama Lengkap, Kelas (9A–9I), dan Nomor Absen.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
              <div className="text-sm font-bold text-amber-800">2. Eksplorasi Level 1–4 (25 Menit)</div>
              <p className="text-sm text-slate-700 mt-1.5">
                Siswa menuntaskan 4 level secara bertahap. Ingatkan siswa agar membaca kotak
                pembahasan setelah menjawab dan mencoba simulasi ekosistem di Level 3 hingga lestari.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
              <div className="text-sm font-bold text-emerald-800">3. Refleksi & Laporan PDF (10 Menit)</div>
              <p className="text-sm text-slate-700 mt-1.5">
                Siswa mengunduh file PDF laporan hasil belajar lalu mengumpulkannya ke Google
                Classroom/LMS atau WhatsApp guru, dilanjutkan diskusi refleksi aksi nyata di SMPN 1
                Jombang.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LIVE EDITOR */}
      {activeTab === 'editor' && (
        <div className="bg-white border border-emerald-950/10 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Pengaturan & Edit Bank Soal</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Perubahan langsung aktif di permainan ini dan ikut tersimpan ketika Anda mengunduh
                versi 1 file HTML.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDefaultConfig();
                  setSavedNotice(false);
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Bawaan</span>
              </button>
              <button
                type="button"
                onClick={handleSaveChanges}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Perubahan</span>
              </button>
            </div>
          </div>

          {savedNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 font-medium">
              Konfigurasi dan soal berhasil disimpan!
            </div>
          )}

          {/* Rules editor */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F8FAF7] border border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Poin Dasar per Soal
              </label>
              <input
                type="number"
                min={5}
                max={50}
                value={draftConfig.rules.basePoints}
                onChange={(e) => handleRuleChange('basePoints', Number(e.target.value) || 10)}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jumlah Nyawa (Hati)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={draftConfig.rules.startingLives}
                onChange={(e) => handleRuleChange('startingLives', Number(e.target.value) || 3)}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ambang Lulus Level (%)
              </label>
              <input
                type="number"
                min={40}
                max={100}
                value={draftConfig.rules.passingPercent}
                onChange={(e) => handleRuleChange('passingPercent', Number(e.target.value) || 60)}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
              />
            </div>
          </div>

          {/* Question List Editor */}
          <div className="space-y-4">
            {draftConfig.challenges.map((q) => (
              <div key={q.id} className="p-4 rounded-xl border border-slate-200 space-y-2.5">
                <div className="text-xs font-semibold text-emerald-800">
                  {q.id} · Level {q.levelId} · {q.concept} ({q.type})
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Teks Pertanyaan</label>
                  <textarea
                    rows={2}
                    value={q.prompt}
                    onChange={(e) => handleQuestionEdit(q.id, 'prompt', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Pembahasan / Umpan Balik</label>
                  <textarea
                    rows={2}
                    value={q.explanation}
                    onChange={(e) => handleQuestionEdit(q.id, 'explanation', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
