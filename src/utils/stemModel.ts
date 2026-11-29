/**
 * Model Ilmiah & Matematis Simulasi STEM: Ekosistem Sekolah Hijau (Khalifatullah Fil 'Ard)
 *
 * Asumsi & Penyederhanaan Model (ditampilkan ke siswa):
 * 1. Skala simulasi merepresentasikan 1 lingkungan sekolah menengah (± 800 warga sekolah)
 *    dalam satuan harian agar perubahan variabel langsung terbaca.
 * 2. Serapan karbon pohon dihitung dengan rata-rata pohon peneduh muda (~0.06 kg CO2/hari/pohon
 *    atau ± 22 kg CO2/tahun/pohon).
 * 3. Penghematan energi & energi surya menurunkan emisi listrik berbasis fosil (faktor ~0.5 kg CO2e/kWh).
 * 4. Sampah plastik sekali pakai memicu emisi siklus hidup & risiko sumbatan saluran air (faktor 0.85 kg CO2e/kemasan).
 * 5. Nilai yang dihasilkan adalah DATA SIMULASI edukatif untuk melatih penalaran sebab-akibat.
 */

export interface StemSimulationInputs {
  /** Penggunaan plastik sekali pakai per minggu per kelas (0 - 30 kemasan) */
  plasticPerWeek: number;
  /** Jumlah pohon produktif & taman resapan di sekolah (5 - 120 pohon) */
  treeCount: number;
  /** Adopsi panel surya & teknologi energi bersih atap sekolah (0 - 100 %) */
  solarAdoptionPct: number;
  /** Disiplin hemat air & listrik warga sekolah (0 - 100 %) */
  energySavingPct: number;
}

export interface StemSimulationOutputs {
  /** Total emisi kotor sekolah (kg CO2e/hari) */
  grossEmissionKg: number;
  /** Karbon terserap oleh vegetasi sekolah (kg CO2/hari) */
  carbonAbsorbedKg: number;
  /** Energi listrik bersih yang dihasilkan panel surya (kWh/hari) */
  solarEnergyKwh: number;
  /** Emisi bersih setelah dikurangi serapan & energi surya (kg CO2e/hari) */
  netEmissionKg: number;
  /** Kualitas air sungai/saluran sekolah (0 - 100 %) */
  waterQualityPct: number;
  /** Indeks kelestarian gabungan / Tawazun (0 - 100 %) */
  sustainabilityIndex: number;
  /** Status ekosistem berpasangan teks + kategori */
  statusCode: 'LESTARI' | 'WASPADA' | 'RAWAN';
  statusLabel: string;
}

export interface StemExperimentRecord {
  id: string;
  trialNumber: number;
  timestamp: string;
  inputs: StemSimulationInputs;
  outputs: StemSimulationOutputs;
  note: string;
}

export const DEFAULT_STEM_INPUTS: StemSimulationInputs = {
  plasticPerWeek: 18,
  treeCount: 25,
  solarAdoptionPct: 20,
  energySavingPct: 35,
};

export function computeStemSimulation(inputs: StemSimulationInputs): StemSimulationOutputs {
  const plasticScore = 1 - Math.min(Math.max(inputs.plasticPerWeek, 0), 30) / 30;
  const treeScore = Math.min(Math.max((inputs.treeCount - 5) / 115, 0), 1);
  const solarScore = Math.min(Math.max(inputs.solarAdoptionPct / 100, 0), 1);
  const savingScore = Math.min(Math.max(inputs.energySavingPct / 100, 0), 1);

  // Perhitungan kuantitatif (Science & Math)
  const carbonAbsorbedKg = Number((inputs.treeCount * 0.06).toFixed(2));
  const solarEnergyKwh = Number((inputs.solarAdoptionPct * 0.45).toFixed(1));
  const grossEmissionKg = Number(
    ((100 - inputs.energySavingPct) * 0.35 + inputs.plasticPerWeek * 0.85).toFixed(2)
  );
  const emissionOffset = carbonAbsorbedKg + solarEnergyKwh * 0.5;
  const netEmissionKg = Number(Math.max(0.5, grossEmissionKg - emissionOffset).toFixed(2));

  // Kualitas air dipengaruhi oleh rendahnya plastik & tingginya vegetasi resapan
  const waterQualityPct = Math.round(
    Math.min(100, Math.max(15, plasticScore * 65 + treeScore * 25 + savingScore * 10))
  );

  // Indeks Tawazun berbobot
  const sustainabilityIndex = Math.round(
    (plasticScore * 0.3 + treeScore * 0.25 + solarScore * 0.2 + savingScore * 0.25) * 100
  );

  let statusCode: StemSimulationOutputs['statusCode'] = 'RAWAN';
  let statusLabel = 'RAWAN KERUSAKAN (FASAD)';
  if (sustainabilityIndex >= 80) {
    statusCode = 'LESTARI';
    statusLabel = 'LESTARI (TAWAZUN)';
  } else if (sustainabilityIndex >= 55) {
    statusCode = 'WASPADA';
    statusLabel = 'PERLU PERBAIKAN (ISLAH)';
  }

  return {
    grossEmissionKg,
    carbonAbsorbedKg,
    solarEnergyKwh,
    netEmissionKg,
    waterQualityPct,
    sustainabilityIndex,
    statusCode,
    statusLabel,
  };
}

export const STEM_ASSUMPTIONS = [
  'Skala simulasi mewakili aktivitas harian 1 sekolah (± 800 siswa & guru).',
  'Serapan karbon diasumsikan ± 0,06 kg CO₂/hari per pohon peneduh produktif.',
  'Panel surya atap menghasilkan hingga 45 kWh/hari pada kapasitas 100%.',
  'Semua angka berstatus DATA SIMULASI untuk menguji hubungan sebab-akibat.',
];
