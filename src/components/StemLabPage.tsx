import React, { useMemo, useState } from 'react';
import {
  Atom,
  Cpu,
  Wrench,
  Calculator,
  Trash2,
  Download,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { Ecosystem3DLab } from './Ecosystem3DLab';
import {
  computeStemSimulation,
  STEM_ASSUMPTIONS,
  type StemExperimentRecord,
  type StemSimulationInputs,
  type StemSimulationOutputs,
} from '../utils/stemModel';

export interface StemWorksheetState {
  independentVar: string;
  dependentVar: string;
  engineeringDesign: string;
  conclusion: string;
}

interface StemLabPageProps {
  inputs: StemSimulationInputs;
  onChangeInputs: (next: StemSimulationInputs) => void;
  experiments: StemExperimentRecord[];
  onAddExperiment: (inputs: StemSimulationInputs, outputs: StemSimulationOutputs) => void;
  onClearExperiments: () => void;
  worksheet: StemWorksheetState;
  onChangeWorksheet: (next: StemWorksheetState) => void;
  onDownloadPdf: () => void;
}

export function StemLabPage({
  inputs,
  onChangeInputs,
  experiments,
  onAddExperiment,
  onClearExperiments,
  worksheet,
  onChangeWorksheet,
  onDownloadPdf,
}: StemLabPageProps) {
  const [activePillar, setActivePillar] = useState<'S' | 'T' | 'E' | 'M'>('S');
  const currentOutputs = useMemo(() => computeStemSimulation(inputs), [inputs]);

  // SVG Chart geometry for experiments
  const chartData = useMemo(() => {
    const w = 520;
    const h = 190;
    const padL = 40;
    const padR = 20;
    const padT = 18;
    const padB = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const points = experiments.map((exp, idx) => {
      const x =
        experiments.length === 1
          ? padL + plotW / 2
          : padL + (idx / (experiments.length - 1)) * plotW;
      const ySust = padT + (1 - exp.outputs.sustainabilityIndex / 100) * plotH;
      const yNet =
        padT + (1 - Math.min(exp.outputs.netEmissionKg, 40) / 40) * plotH;
      return { x, ySust, yNet, exp };
    });

    const sustPath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.ySust.toFixed(1)}`)
      .join(' ');
    const netPath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yNet.toFixed(1)}`)
      .join(' ');

    return { w, h, padL, padR, padT, padB, plotW, plotH, points, sustPath, netPath };
  }, [experiments]);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header */}
      <section className="bg-gradient-to-r from-emerald-700 via-teal-600 to-sky-600 text-white rounded-2xl p-6 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-amber-200">
              Lab Maya 3D · Pendekatan STEM + Nilai Khalifatullah Fil 'Ard
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Laboratorium 3D Ekosistem Sekolah Hijau
            </h1>
            <p className="text-sm text-emerald-50/95 mt-2 max-w-2xl">
              Eksplorasi hubungan sebab-akibat antara perilaku manusia dan kelestarian bumi secara
              visual 3D. Ubah variabel, amati animasi sungai, pohon, panel surya, dan turbin angin,
              lalu rekam minimal 3 data percobaan.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadPdf}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-emerald-900 text-sm font-semibold hover:bg-amber-50 transition-colors whitespace-nowrap shadow-sm"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            <span>Unduh Laporan & Data STEM (PDF)</span>
          </button>
        </div>
      </section>

      {/* Interactive 3D Viewport */}
      <Ecosystem3DLab
        inputs={inputs}
        onChangeInputs={onChangeInputs}
        onRecordTrial={onAddExperiment}
      />

      {/* STEM 4 Pillars + Mathematical Model + Simulation Assumptions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-emerald-950/10 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Analisis 4 Pilar STEM dalam Peran Khalifah
          </h2>

          <div className="mt-4 flex flex-wrap gap-2">
            {[
              {
                id: 'S' as const,
                label: 'Science (Sains)',
                icon: Atom,
                activeCls: 'bg-cyan-700 text-white',
                idleCls: 'bg-cyan-50 text-cyan-900 hover:bg-cyan-100',
              },
              {
                id: 'T' as const,
                label: 'Technology (Teknologi)',
                icon: Cpu,
                activeCls: 'bg-indigo-600 text-white',
                idleCls: 'bg-indigo-50 text-indigo-900 hover:bg-indigo-100',
              },
              {
                id: 'E' as const,
                label: 'Engineering (Rekayasa)',
                icon: Wrench,
                activeCls: 'bg-amber-600 text-white',
                idleCls: 'bg-amber-50 text-amber-900 hover:bg-amber-100',
              },
              {
                id: 'M' as const,
                label: 'Mathematics (Matematika)',
                icon: Calculator,
                activeCls: 'bg-emerald-700 text-white',
                idleCls: 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100',
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activePillar === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePillar(tab.id)}
                  className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    active ? tab.activeCls : tab.idleCls
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div
            className={`mt-5 p-4 rounded-xl border text-sm text-slate-700 space-y-2 leading-relaxed transition-colors ${
              activePillar === 'S'
                ? 'bg-cyan-50/55 border-cyan-200'
                : activePillar === 'T'
                ? 'bg-indigo-50/55 border-indigo-200'
                : activePillar === 'E'
                ? 'bg-amber-50/55 border-amber-200'
                : 'bg-emerald-50/55 border-emerald-200'
            }`}
          >
            {activePillar === 'S' && (
              <>
                <div className="font-bold text-slate-900">
                  Sains Ekologi & Siklus Karbon (QS. Ar-Rum [30]: 41)
                </div>
                <p>
                  Pohon menyerap karbon dioksida (CO₂) melalui fotosintesis dan mempercepat resapan
                  air hujan. Sebaliknya, plastik sekali pakai dan pemborosan listrik menaikkan
                  beban emisi serta mencemari sungai sekolah.
                </p>
                <div className="font-mono-num text-xs text-emerald-800 pt-1">
                  Saat ini: {inputs.treeCount} pohon menyerap{' '}
                  <strong>{currentOutputs.carbonAbsorbedKg} kg CO₂/hari</strong> · Kualitas Air:{' '}
                  <strong>{currentOutputs.waterQualityPct}%</strong>
                </div>
              </>
            )}
            {activePillar === 'T' && (
              <>
                <div className="font-bold text-slate-900">
                  Teknologi Energi Bersih & Sensor Lingkungan
                </div>
                <p>
                  Panel surya atap dan turbin angin memanfaatkan energi terbarukan ciptaan Allah Swt.
                  tanpa mengotori udara, sementara sensor kualitas air membantu memantau kondisi
                  ekosistem secara terukur.
                </p>
                <div className="font-mono-num text-xs text-emerald-800 pt-1">
                  Produksi Panel Surya ({inputs.solarAdoptionPct}%):{' '}
                  <strong>{currentOutputs.solarEnergyKwh} kWh/hari</strong>
                </div>
              </>
            )}
            {activePillar === 'E' && (
              <>
                <div className="font-bold text-slate-900">
                  Rekayasa Solusi Sekolah Hijau (Prinsip Islah)
                </div>
                <p>
                  Tantangan rekayasa: rancang kombinasi pengurangan plastik, penanaman pohon, dan
                  efisiensi energi di SMPN 1 Jombang hingga Indeks Tawazun mencapai minimal{' '}
                  <strong>80% (Status: LESTARI)</strong> dengan tetap realistis diterapkan siswa.
                </p>
                <div className="text-xs font-semibold text-emerald-800 pt-1">
                  Status Rancangan Saat Ini: {currentOutputs.statusLabel} (
                  {currentOutputs.sustainabilityIndex}%)
                </div>
              </>
            )}
            {activePillar === 'M' && (
              <>
                <div className="font-bold text-slate-900">
                  Pemodelan Matematis Emisi & Indeks Tawazun
                </div>
                <p>
                  Model menghitung keseimbangan harian antara emisi kotor dan pengurang emisi:
                </p>
                <div className="font-mono-num text-xs bg-white border border-slate-200 rounded-lg p-3 space-y-1 text-slate-800">
                  <div>
                    Emisi Kotor = (100 - Hemat%) × 0,35 + Plastik × 0,85 ={' '}
                    <strong>{currentOutputs.grossEmissionKg} kg CO₂e/hari</strong>
                  </div>
                  <div>
                    Pengurang = (Pohon × 0,06) + (Panel Surya kWh × 0,5) ={' '}
                    <strong>
                      {(
                        currentOutputs.carbonAbsorbedKg +
                        currentOutputs.solarEnergyKwh * 0.5
                      ).toFixed(2)}{' '}
                      kg CO₂e/hari
                    </strong>
                  </div>
                  <div>
                    Emisi Bersih ={' '}
                    <strong className="text-emerald-800">
                      {currentOutputs.netEmissionKg} kg CO₂e/hari
                    </strong>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Simulation Assumptions */}
        <div className="lg:col-span-5 bg-white border border-emerald-950/10 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Info className="w-4 h-4 text-emerald-700" />
              <span>Asumsi & Batasan Simulasi</span>
            </div>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 list-disc pl-5">
              {STEM_ASSUMPTIONS.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          </div>

          <div className="mt-5 p-4 rounded-xl bg-[#EFF5EF] border border-emerald-950/10">
            <div className="text-xs font-semibold text-emerald-900">
              Progres Eksperimen Lab Maya
            </div>
            <div className="mt-1 flex items-center justify-between text-sm">
              <span className="text-slate-700">Data percobaan terekam:</span>
              <span className="font-mono-num font-bold text-emerald-900">
                {experiments.length} / 3 minimal
              </span>
            </div>
            {experiments.length >= 3 && (
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4" />
                <span>Target minimal 3 percobaan terpenuhi!</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recorded Data Table + Automatic SVG Graph (Data Simulasi) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-emerald-950/10 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Tabel Rekam Data Percobaan (Data Simulasi)
              </h2>
              <p className="text-xs text-slate-500">
                Klik tombol "Rekam Data Percobaan" pada panel 3D di atas setelah mengubah variabel.
              </p>
            </div>
            {experiments.length > 0 && (
              <button
                type="button"
                onClick={onClearExperiments}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:text-red-800 px-2.5 py-1.5 rounded-lg hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Bersihkan Tabel</span>
              </button>
            )}
          </div>

          {experiments.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-500">
              Belum ada data percobaan terekam. Ubah slider pada simulasi 3D lalu tekan{' '}
              <strong>Rekam Data Percobaan</strong>.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-3 font-semibold">Uji</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">Plastik</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">Pohon</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">Surya</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">Hemat</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">CO₂ Bersih</th>
                    <th className="py-2.5 font-semibold text-right">Tawazun</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono-num">
                  {experiments.map((exp) => (
                    <tr key={exp.id}>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">
                        #{exp.trialNumber}
                      </td>
                      <td className="py-2.5 pr-3 text-right">{exp.inputs.plasticPerWeek} bks</td>
                      <td className="py-2.5 pr-3 text-right">{exp.inputs.treeCount}</td>
                      <td className="py-2.5 pr-3 text-right">{exp.inputs.solarAdoptionPct}%</td>
                      <td className="py-2.5 pr-3 text-right">{exp.inputs.energySavingPct}%</td>
                      <td className="py-2.5 pr-3 text-right">{exp.outputs.netEmissionKg} kg</td>
                      <td className="py-2.5 text-right font-bold text-emerald-800">
                        {exp.outputs.sustainabilityIndex}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Automatic SVG Graph */}
        <div className="lg:col-span-5 bg-white border border-emerald-950/10 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-slate-900">Grafik Pola Data Simulasi</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-3">
            Perbandingan Indeks Kelestarian (%) vs Emisi Bersih (skala 0–40 kg CO₂e/hari)
          </p>

          {experiments.length === 0 ? (
            <div className="h-48 flex items-center justify-center rounded-xl bg-[#F8FAF7] border border-slate-200 text-xs text-slate-500 px-4 text-center">
              Grafik otomatis muncul setelah minimal 1 percobaan direkam.
            </div>
          ) : (
            <div>
              <svg
                viewBox={`0 0 ${chartData.w} ${chartData.h}`}
                className="w-full h-48 bg-[#F8FAF7] rounded-xl border border-slate-200"
                role="img"
                aria-label="Grafik Indeks Kelestarian dan Emisi Bersih"
              >
                {/* Grid lines */}
                {[0, 25, 50, 75, 100].map((val) => {
                  const y =
                    chartData.padT + (1 - val / 100) * chartData.plotH;
                  return (
                    <g key={val}>
                      <line
                        x1={chartData.padL}
                        y1={y}
                        x2={chartData.w - chartData.padR}
                        y2={y}
                        stroke="#E2E8F0"
                        strokeWidth="1"
                      />
                      <text
                        x={chartData.padL - 6}
                        y={y + 3}
                        textAnchor="end"
                        fontSize="10"
                        fill="#64748B"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Lines */}
                {chartData.points.length > 1 && (
                  <>
                    <path
                      d={chartData.sustPath}
                      fill="none"
                      stroke="#047857"
                      strokeWidth="2.5"
                    />
                    <path
                      d={chartData.netPath}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="2.5"
                      strokeDasharray="5 4"
                    />
                  </>
                )}

                {/* Points */}
                {chartData.points.map((p) => (
                  <g key={p.exp.id}>
                    <circle cx={p.x} cy={p.ySust} r="4.5" fill="#047857" />
                    <circle cx={p.x} cy={p.yNet} r="4.5" fill="#D97706" />
                    <text
                      x={p.x}
                      y={chartData.h - 10}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#475569"
                    >
                      Uji #{p.exp.trialNumber}
                    </text>
                  </g>
                ))}
              </svg>

              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-1 bg-emerald-700 inline-block" />
                  <span>Indeks Kelestarian (%)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-1 bg-amber-600 inline-block" />
                  <span>Emisi Bersih (relatif maks 40 kg)</span>
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Engineering Design & Inquiry Worksheet */}
      <section className="bg-white border border-emerald-950/10 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Lembar Inkuiri & Rancangan Solusi Siswa (STEM)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Jawaban otomatis tersimpan dan ikut tercetak dalam file Laporan PDF.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Variabel Bebas yang Kamu Ubah
            </label>
            <input
              type="text"
              value={worksheet.independentVar}
              onChange={(e) =>
                onChangeWorksheet({ ...worksheet, independentVar: e.target.value })
              }
              placeholder="Contoh: Jumlah plastik mingguan dan jumlah pohon"
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Variabel Terikat yang Diamati
            </label>
            <input
              type="text"
              value={worksheet.dependentVar}
              onChange={(e) =>
                onChangeWorksheet({ ...worksheet, dependentVar: e.target.value })
              }
              placeholder="Contoh: Indeks Kelestarian, kualitas air, dan CO2 bersih"
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Rancangan Solusi Rekayasa untuk SMPN 1 Jombang
            </label>
            <textarea
              rows={3}
              value={worksheet.engineeringDesign}
              onChange={(e) =>
                onChangeWorksheet({ ...worksheet, engineeringDesign: e.target.value })
              }
              placeholder="Tuliskan rancangan aksi nyata untuk mengurangi sampah plastik & menghemat energi di sekolah..."
              className="w-full p-3 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kesimpulan Berbasis Data & Nilai Khalifatullah Fil 'Ard
            </label>
            <textarea
              rows={3}
              value={worksheet.conclusion}
              onChange={(e) =>
                onChangeWorksheet({ ...worksheet, conclusion: e.target.value })
              }
              placeholder="Tuliskan hubungan hasil percobaan 3D dengan amanah menjaga keseimbangan (tawazun)..."
              className="w-full p-3 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
