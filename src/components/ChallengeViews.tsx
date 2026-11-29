import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  ArrowRight,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { ChallengeItem } from '../config/gameConfig';
import { ChallengeIllustration } from './Illustrations';

interface ChallengeViewProps {
  challenge: ChallengeItem;
  hasAnswered: boolean;
  isCorrect: boolean | null;
  hintsRevealed: number;
  onRevealHint: () => void;
  onSubmitAnswer: (result: {
    isCorrect: boolean;
    userSummary: string;
    correctSummary: string;
    completedSimulation?: boolean;
  }) => void;
  onNext: () => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function ChallengeCard({
  challenge,
  hasAnswered,
  isCorrect,
  hintsRevealed,
  onRevealHint,
  onSubmitAnswer,
  onNext,
}: ChallengeViewProps) {
  // Multiple choice / True-False / Simulation option selection
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // Fill-in-the-blank state
  const [blankInput, setBlankInput] = useState('');

  // Matching state: maps leftId -> rightId
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});

  const shuffledRightOptions = useMemo(() => {
    if (!challenge.pairs) return [];
    return shuffleArray(challenge.pairs.map((p) => ({ id: p.id, text: p.right })));
  }, [challenge.id, challenge.pairs]);

  // Simulation slider state
  const initialSimValues = useMemo(() => {
    const init: Record<string, number> = {};
    if (challenge.simulation) {
      for (const s of challenge.simulation.sliders) {
        init[s.id] = s.defaultValue;
      }
    }
    return init;
  }, [challenge.id, challenge.simulation]);

  const [simValues, setSimValues] = useState<Record<string, number>>(initialSimValues);

  // Compute live ecosystem metrics for simulation
  const simMetrics = useMemo(() => {
    if (!challenge.simulation) return null;
    let totalScore = 0;
    for (const s of challenge.simulation.sliders) {
      const val = simValues[s.id] ?? s.defaultValue;
      const ratio = (val - s.min) / (s.max - s.min || 1);
      const score = s.positiveDirection === 'higher' ? ratio : 1 - ratio;
      totalScore += score;
    }
    const sustainabilityIndex = Math.round((totalScore / challenge.simulation.sliders.length) * 100);
    const statusLabel =
      sustainabilityIndex >= 80
        ? 'LESTARI (TAWAZUN)'
        : sustainabilityIndex >= 55
        ? 'PERLU PERBAIKAN'
        : 'RAWAN KERUSAKAN (FASAD)';
    return {
      sustainabilityIndex,
      statusLabel,
      isBalanced: sustainabilityIndex >= 80,
    };
  }, [challenge.simulation, simValues]);

  const handleSubmitMcq = () => {
    if (selectedOption === null || !challenge.options || challenge.correctIndex === undefined) return;
    const correct = selectedOption === challenge.correctIndex;
    onSubmitAnswer({
      isCorrect: correct,
      userSummary: challenge.options[selectedOption],
      correctSummary: challenge.options[challenge.correctIndex],
    });
  };

  const handleSubmitBlank = () => {
    const normalized = blankInput.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!normalized || !challenge.acceptedAnswers) return;
    const correct = challenge.acceptedAnswers.some(
      (ans) => ans.toLowerCase() === normalized
    );
    onSubmitAnswer({
      isCorrect: correct,
      userSummary: blankInput.trim(),
      correctSummary: challenge.acceptedAnswers[0],
    });
  };

  const handleRightItemClick = (rightId: string) => {
    if (hasAnswered || !selectedLeftId) return;
    setMatchedPairs((prev) => ({
      ...prev,
      [selectedLeftId]: rightId,
    }));
    setSelectedLeftId(null);
  };

  const handleClearPair = (leftId: string) => {
    if (hasAnswered) return;
    setMatchedPairs((prev) => {
      const next = { ...prev };
      delete next[leftId];
      return next;
    });
  };

  const handleSubmitMatching = () => {
    if (!challenge.pairs) return;
    const allMatched = challenge.pairs.every((p) => matchedPairs[p.id]);
    if (!allMatched) return;

    const correctCount = challenge.pairs.filter((p) => matchedPairs[p.id] === p.id).length;
    const allCorrect = correctCount === challenge.pairs.length;

    const userSummary = challenge.pairs
      .map((p) => {
        const chosenRight = challenge.pairs?.find((r) => r.id === matchedPairs[p.id])?.right || '-';
        return `${p.left} -> ${chosenRight}`;
      })
      .join('; ');
    const correctSummary = challenge.pairs.map((p) => `${p.left} -> ${p.right}`).join('; ');

    onSubmitAnswer({
      isCorrect: allCorrect,
      userSummary: `${correctCount}/${challenge.pairs.length} pasangan tepat (${userSummary})`,
      correctSummary,
    });
  };

  const handleSubmitSimulation = () => {
    if (!challenge.simulation || selectedOption === null) return;
    const correct = selectedOption === challenge.simulation.correctIndex;
    onSubmitAnswer({
      isCorrect: correct,
      userSummary: `${challenge.simulation.options[selectedOption]} (Indeks simulasi: ${simMetrics?.sustainabilityIndex ?? 0}%)`,
      correctSummary: challenge.simulation.options[challenge.simulation.correctIndex],
      completedSimulation: simMetrics?.isBalanced ?? false,
    });
  };

  const typeLabelMap: Record<ChallengeItem['type'], string> = {
    'multiple-choice': 'Pilihan Ganda',
    'true-false': 'Benar atau Salah',
    matching: 'Cocokkan Pasangan',
    'fill-blank': 'Isian Singkat',
    simulation: 'Simulasi Interaktif',
  };

  const canSubmit = (() => {
    if (hasAnswered) return false;
    if (challenge.type === 'multiple-choice' || challenge.type === 'true-false') {
      return selectedOption !== null;
    }
    if (challenge.type === 'fill-blank') {
      return blankInput.trim().length > 0;
    }
    if (challenge.type === 'matching') {
      return Boolean(challenge.pairs && challenge.pairs.every((p) => matchedPairs[p.id]));
    }
    if (challenge.type === 'simulation') {
      return selectedOption !== null;
    }
    return false;
  })();

  const handlePrimarySubmit = () => {
    if (challenge.type === 'multiple-choice' || challenge.type === 'true-false') {
      handleSubmitMcq();
    } else if (challenge.type === 'fill-blank') {
      handleSubmitBlank();
    } else if (challenge.type === 'matching') {
      handleSubmitMatching();
    } else if (challenge.type === 'simulation') {
      handleSubmitSimulation();
    }
  };

  return (
    <div className="bg-white border border-emerald-950/10 rounded-2xl p-5 sm:p-7 shadow-sm animate-pop-in">
      {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pb-4 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-emerald-800">{challenge.concept}</span>
          <span aria-hidden="true">·</span>
          <span>{typeLabelMap[challenge.type]}</span>
          <span aria-hidden="true">·</span>
          <span>{challenge.cognitiveLevel}</span>
        </div>
        {!hasAnswered && (
          <button
            type="button"
            onClick={onRevealHint}
            disabled={hintsRevealed >= 2}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 hover:text-amber-800 disabled:opacity-40 disabled:cursor-not-allowed py-1 px-2 rounded-md hover:bg-amber-50 transition-colors whitespace-nowrap"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            {hintsRevealed === 0
              ? 'Petunjuk 1'
              : hintsRevealed === 1
              ? 'Petunjuk 2'
              : 'Petunjuk Habis'}
          </button>
        )}
      </div>

      {/* Illustration + Prompt */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-4">
          <ChallengeIllustration
            type={challenge.illustrationKey}
            className="w-full h-32 md:h-36 object-contain"
          />
        </div>
        <div className="md:col-span-8">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-snug">
            {challenge.prompt}
          </h2>

          {/* Hints */}
          {hintsRevealed > 0 && (
            <div className="mt-3 space-y-2">
              {challenge.hints.slice(0, hintsRevealed).map((hint, idx) => (
                <div
                  key={idx}
                  className="text-sm text-amber-900 bg-amber-50 border border-amber-200/80 rounded-xl px-3.5 py-2.5"
                >
                  <span className="font-semibold">Petunjuk {idx + 1}: </span>
                  {hint}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Challenge Mechanic */}
      <div className="mt-6">
        {/* 1 & 2. Multiple Choice / True-False */}
        {(challenge.type === 'multiple-choice' || challenge.type === 'true-false') &&
          challenge.options && (
            <div
              className={`grid gap-3 ${
                challenge.type === 'true-false' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {challenge.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isAnswerKey = idx === challenge.correctIndex;
                let stateClass =
                  'border-slate-200 bg-white hover:border-emerald-600 hover:bg-emerald-50/40 text-slate-800';

                if (hasAnswered) {
                  if (isAnswerKey) {
                    stateClass = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                  } else if (isSelected && !isAnswerKey) {
                    stateClass = 'border-red-500 bg-red-50 text-red-900';
                  } else {
                    stateClass = 'border-slate-200 bg-slate-50/60 text-slate-500';
                  }
                } else if (isSelected) {
                  stateClass = 'border-emerald-700 bg-emerald-50/80 text-emerald-950 font-medium ring-1 ring-emerald-700';
                }

                const letter = String.fromCharCode(65 + idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full min-h-[48px] text-left px-4 py-3.5 rounded-xl border transition-colors flex items-start gap-3 ${stateClass}`}
                  >
                    <span
                      className={`w-6 h-6 rounded-md text-xs font-mono-num font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected || (hasAnswered && isAnswerKey)
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-sm sm:text-base leading-relaxed flex-1">{opt}</span>
                    {hasAnswered && isAnswerKey && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    )}
                    {hasAnswered && isSelected && !isAnswerKey && (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

        {/* 3. Fill in the Blank */}
        {challenge.type === 'fill-blank' && (
          <div className="max-w-md">
            <label
              htmlFor="fill-blank-input"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Jawaban Singkat
            </label>
            <input
              id="fill-blank-input"
              type="text"
              value={blankInput}
              disabled={hasAnswered}
              onChange={(e) => setBlankInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canSubmit) {
                  handlePrimarySubmit();
                }
              }}
              placeholder={challenge.blankPlaceholder || 'Ketik jawabanmu di sini...'}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:border-emerald-700 focus:outline-none disabled:bg-slate-50"
            />
            {hasAnswered && challenge.acceptedAnswers && (
              <p className="mt-2 text-sm text-slate-600">
                Kunci jawaban yang diterima:{' '}
                <span className="font-semibold text-emerald-800">
                  {challenge.acceptedAnswers[0]}
                </span>
              </p>
            )}
          </div>
        )}

        {/* 4. Matching Pairs */}
        {challenge.type === 'matching' && challenge.pairs && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-600">
              Cara bermain: Klik salah satu kartu di <strong>Kolom Kiri</strong>, lalu klik
              pasangannya di <strong>Kolom Kanan</strong>. Klik kartu kiri lagi untuk melepas pasangan.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left Column */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500">Istilah / Situasi</div>
                {challenge.pairs.map((pair, idx) => {
                  const matchedRightId = matchedPairs[pair.id];
                  const matchedRightText = challenge.pairs?.find(
                    (p) => p.id === matchedRightId
                  )?.right;
                  const isActive = selectedLeftId === pair.id;
                  const pairCorrect = hasAnswered && matchedRightId === pair.id;
                  const pairWrong = hasAnswered && matchedRightId !== pair.id;

                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => {
                        if (matchedRightId) {
                          handleClearPair(pair.id);
                        } else {
                          setSelectedLeftId(isActive ? null : pair.id);
                        }
                      }}
                      className={`w-full min-h-[52px] text-left p-3.5 rounded-xl border transition-colors ${
                        pairCorrect
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                          : pairWrong
                          ? 'border-red-400 bg-red-50 text-red-900'
                          : isActive
                          ? 'border-emerald-700 bg-emerald-50 ring-1 ring-emerald-700'
                          : matchedRightId
                          ? 'border-emerald-300 bg-emerald-50/40'
                          : 'border-slate-200 bg-white hover:border-emerald-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {idx + 1}. {pair.left}
                        </span>
                        {matchedRightId && !hasAnswered && (
                          <span className="text-xs text-emerald-700 font-medium">Terpasang (klik untuk ubah)</span>
                        )}
                      </div>
                      {matchedRightText && (
                        <div className="mt-1.5 text-xs text-slate-600 border-t border-slate-200/70 pt-1.5">
                          Dipasangkan dengan: {matchedRightText}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Right Column */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500">Makna / Prinsip Khalifah</div>
                {shuffledRightOptions.map((rightOpt) => {
                  const usedByLeft = Object.entries(matchedPairs).find(
                    ([, rId]) => rId === rightOpt.id
                  );
                  return (
                    <button
                      key={rightOpt.id}
                      type="button"
                      disabled={hasAnswered || !selectedLeftId}
                      onClick={() => handleRightItemClick(rightOpt.id)}
                      className={`w-full min-h-[52px] text-left p-3.5 rounded-xl border text-sm transition-colors ${
                        usedByLeft
                          ? 'border-slate-200 bg-slate-50 text-slate-500'
                          : selectedLeftId
                          ? 'border-amber-400 bg-amber-50/40 hover:bg-amber-50 text-slate-900 cursor-pointer'
                          : 'border-slate-200 bg-white text-slate-700 opacity-85'
                      }`}
                    >
                      {rightOpt.text}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 5. Interactive Simulation */}
        {challenge.type === 'simulation' && challenge.simulation && simMetrics && (
          <div className="space-y-5">
            <div className="bg-[#F4F8F5] border border-emerald-900/10 rounded-xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
                  <span>Panel Simulasi Ekosistem Sekolah</span>
                </div>
                <button
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => setSimValues(initialSimValues)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 disabled:opacity-40"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Slider
                </button>
              </div>
              <p className="text-sm text-slate-700 mb-4">{challenge.simulation.scenario}</p>

              {/* Live Sustainability Readout */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 mb-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-slate-500">
                    Indeks Kelestarian Lingkungan (Data Simulasi)
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      simMetrics.sustainabilityIndex >= 80
                        ? 'text-emerald-700'
                        : simMetrics.sustainabilityIndex >= 55
                        ? 'text-amber-700'
                        : 'text-red-700'
                    }`}
                  >
                    {simMetrics.statusLabel}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        simMetrics.sustainabilityIndex >= 80
                          ? 'bg-emerald-600'
                          : simMetrics.sustainabilityIndex >= 55
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${simMetrics.sustainabilityIndex}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-base font-semibold text-slate-900 w-12 text-right">
                    {simMetrics.sustainabilityIndex}%
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {challenge.simulation.targetDescription}
                </p>
              </div>

              {/* Sliders */}
              <div className="space-y-4">
                {challenge.simulation.sliders.map((slider) => {
                  const val = simValues[slider.id] ?? slider.defaultValue;
                  return (
                    <div key={slider.id}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <label htmlFor={`sim-${slider.id}`} className="font-medium text-slate-800">
                          {slider.label}
                        </label>
                        <span className="font-mono-num text-xs font-semibold text-emerald-800">
                          {val} {slider.unit}
                        </span>
                      </div>
                      <input
                        id={`sim-${slider.id}`}
                        type="range"
                        min={slider.min}
                        max={slider.max}
                        step={slider.step}
                        value={val}
                        disabled={hasAnswered}
                        onChange={(e) =>
                          setSimValues((prev) => ({
                            ...prev,
                            [slider.id]: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-emerald-700 cursor-pointer h-2 bg-slate-200 rounded-lg"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Follow-up Analysis Question */}
            <div>
              <p className="text-sm sm:text-base font-semibold text-slate-900 mb-3">
                {challenge.simulation.questionPrompt}
              </p>
              <div className="space-y-2.5">
                {challenge.simulation.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isAnswerKey = idx === challenge.simulation?.correctIndex;
                  let stateClass =
                    'border-slate-200 bg-white hover:border-emerald-600 text-slate-800';
                  if (hasAnswered) {
                    if (isAnswerKey) {
                      stateClass = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                    } else if (isSelected && !isAnswerKey) {
                      stateClass = 'border-red-500 bg-red-50 text-red-900';
                    }
                  } else if (isSelected) {
                    stateClass =
                      'border-emerald-700 bg-emerald-50/80 text-emerald-950 font-medium ring-1 ring-emerald-700';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => setSelectedOption(idx)}
                      className={`w-full min-h-[46px] text-left px-4 py-3 rounded-xl border text-sm sm:text-base transition-colors flex items-start gap-3 ${stateClass}`}
                    >
                      <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 font-mono-num text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Feedback Panel after Answering */}
      {hasAnswered && (
        <div
          className={`mt-6 rounded-xl p-4 border ${
            isCorrect
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
              : 'bg-red-50/80 border-red-200 text-red-950'
          }`}
        >
          <div className="flex items-start gap-3">
            {isCorrect ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1.5 text-sm">
              <div className="font-semibold">
                {isCorrect ? 'Tepat sekali!' : 'Belum tepat — mari cermati penjelasannya'}
              </div>
              <p className="leading-relaxed text-slate-700">{challenge.explanation}</p>
            </div>
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="mt-6 flex items-center justify-end gap-3">
        {!hasAnswered ? (
          <button
            type="button"
            disabled={!canSubmit}
            onClick={handlePrimarySubmit}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            Periksa Jawaban
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 transition-colors whitespace-nowrap"
          >
            <span>Lanjut</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
