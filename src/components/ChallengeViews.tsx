import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  ArrowRight,
  Box,
} from 'lucide-react';
import type { ChallengeItem } from '../config/gameConfig';
import { ChallengeIllustration } from './Illustrations';
import { Ecosystem3DLab } from './Ecosystem3DLab';
import {
  computeStemSimulation,
  DEFAULT_STEM_INPUTS,
  type StemSimulationInputs,
} from '../utils/stemModel';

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

  // Simulation 3D STEM state
  const [stemSimInputs, setStemSimInputs] = useState<StemSimulationInputs>(DEFAULT_STEM_INPUTS);

  const simMetrics = useMemo(() => {
    const out = computeStemSimulation(stemSimInputs);
    return {
      sustainabilityIndex: out.sustainabilityIndex,
      statusLabel: out.statusLabel,
      isBalanced: out.sustainabilityIndex >= 80,
    };
  }, [stemSimInputs]);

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

  const levelThemeMap: Record<
    number,
    {
      cardBorder: string;
      conceptText: string;
      btnBg: string;
      selectedOpt: string;
      hoverOpt: string;
      selectedBadge: string;
    }
  > = {
    1: {
      cardBorder: 'border-sky-200',
      conceptText: 'text-sky-700',
      btnBg: 'bg-sky-600 hover:bg-sky-700',
      selectedOpt: 'border-sky-600 bg-sky-50/90 text-sky-950 font-medium ring-1 ring-sky-600',
      hoverOpt: 'hover:border-sky-500 hover:bg-sky-50/50',
      selectedBadge: 'bg-sky-600 text-white',
    },
    2: {
      cardBorder: 'border-amber-200',
      conceptText: 'text-amber-700',
      btnBg: 'bg-amber-600 hover:bg-amber-700',
      selectedOpt: 'border-amber-600 bg-amber-50/90 text-amber-950 font-medium ring-1 ring-amber-600',
      hoverOpt: 'hover:border-amber-500 hover:bg-amber-50/50',
      selectedBadge: 'bg-amber-600 text-white',
    },
    3: {
      cardBorder: 'border-emerald-200',
      conceptText: 'text-emerald-700',
      btnBg: 'bg-emerald-700 hover:bg-emerald-800',
      selectedOpt: 'border-emerald-700 bg-emerald-50/90 text-emerald-950 font-medium ring-1 ring-emerald-700',
      hoverOpt: 'hover:border-emerald-600 hover:bg-emerald-50/50',
      selectedBadge: 'bg-emerald-700 text-white',
    },
    4: {
      cardBorder: 'border-indigo-200',
      conceptText: 'text-indigo-700',
      btnBg: 'bg-indigo-600 hover:bg-indigo-700',
      selectedOpt: 'border-indigo-600 bg-indigo-50/90 text-indigo-950 font-medium ring-1 ring-indigo-600',
      hoverOpt: 'hover:border-indigo-500 hover:bg-indigo-50/50',
      selectedBadge: 'bg-indigo-600 text-white',
    },
  };
  const cardTheme = levelThemeMap[challenge.levelId] || levelThemeMap[3];

  const idleLetterPalette = [
    'bg-sky-100 text-sky-800',
    'bg-amber-100 text-amber-800',
    'bg-emerald-100 text-emerald-800',
    'bg-indigo-100 text-indigo-800',
  ];

  return (
    <div className={`bg-white border ${cardTheme.cardBorder} rounded-2xl p-5 sm:p-7 shadow-sm animate-pop-in`}>
      {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pb-4 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`font-semibold ${cardTheme.conceptText}`}>{challenge.concept}</span>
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
                let stateClass = `border-slate-200 bg-white ${cardTheme.hoverOpt} text-slate-800`;

                if (hasAnswered) {
                  if (isAnswerKey) {
                    stateClass = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                  } else if (isSelected && !isAnswerKey) {
                    stateClass = 'border-red-500 bg-red-50 text-red-900';
                  } else {
                    stateClass = 'border-slate-200 bg-slate-50/60 text-slate-500';
                  }
                } else if (isSelected) {
                  stateClass = cardTheme.selectedOpt;
                }

                const letter = String.fromCharCode(65 + idx);
                const letterClass =
                  hasAnswered && isAnswerKey
                    ? 'bg-emerald-700 text-white'
                    : hasAnswered && isSelected && !isAnswerKey
                    ? 'bg-red-600 text-white'
                    : isSelected
                    ? cardTheme.selectedBadge
                    : idleLetterPalette[idx % idleLetterPalette.length];
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full min-h-[48px] text-left px-4 py-3.5 rounded-xl border transition-colors flex items-start gap-3 ${stateClass}`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-mono-num font-bold flex items-center justify-center shrink-0 mt-0.5 ${letterClass}`}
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

        {/* 5. Interactive 3D STEM Simulation */}
        {challenge.type === 'simulation' && challenge.simulation && simMetrics && (
          <div className="space-y-5">
            <div className="bg-[#F4F8F5] border border-emerald-900/10 rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <Box className="w-4 h-4 text-emerald-700" />
                  <span>Simulasi STEM 3D Interaktif: Ekosistem Sekolah</span>
                </div>
                <span className="text-xs font-medium text-slate-600">
                  {challenge.simulation.targetDescription}
                </span>
              </div>
              <p className="text-sm text-slate-700">{challenge.simulation.scenario}</p>

              <Ecosystem3DLab
                inputs={stemSimInputs}
                onChangeInputs={(next) => {
                  if (!hasAnswered) setStemSimInputs(next);
                }}
                compact
              />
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
            className={`min-h-[44px] px-6 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap ${cardTheme.btnBg}`}
          >
            Periksa Jawaban
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className={`min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-semibold text-sm transition-colors whitespace-nowrap ${cardTheme.btnBg}`}
          >
            <span>Lanjut</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
