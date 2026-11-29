import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  Flame,
  Trophy,
  Star,
  Volume2,
  VolumeX,
  RotateCcw,
  Download,
  Lock,
  Play,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Box,
  Globe,
} from 'lucide-react';
import {
  DEFAULT_GAME_CONFIG,
  type BadgeConfig,
  type ChallengeItem,
  type GameConfig,
} from './config/gameConfig';
import { ChallengeCard } from './components/ChallengeViews';
import { BadgeIcon, MascotAvatar } from './components/Illustrations';
import { TeacherGuideView } from './components/TeacherGuideView';
import { StemLabPage, type StemWorksheetState } from './components/StemLabPage';
import { ShareWebsiteModal } from './components/ShareWebsiteModal';
import { ConfettiBurst } from './components/ConfettiBurst';
import { LearningModuleSection } from './components/LearningModuleSection';
import {
  DEFAULT_STEM_INPUTS,
  type StemExperimentRecord,
  type StemSimulationInputs,
  type StemSimulationOutputs,
} from './utils/stemModel';
import {
  downloadStudentPdfReport,
  type AnswerRecord,
  type LevelProgressRecord,
} from './utils/pdfReport';
import { soundFX } from './utils/sound';

const LEVEL_THEMES: Record<
  number,
  {
    cardBg: string;
    cardBorder: string;
    kickerText: string;
    btnBg: string;
    barBg: string;
    bannerBg: string;
    bannerBorder: string;
  }
> = {
  1: {
    cardBg: 'bg-gradient-to-br from-white to-sky-50/70',
    cardBorder: 'border-sky-200/80',
    kickerText: 'text-sky-700',
    btnBg: 'bg-sky-600 hover:bg-sky-700',
    barBg: 'bg-sky-600',
    bannerBg: 'bg-sky-50',
    bannerBorder: 'border-sky-200',
  },
  2: {
    cardBg: 'bg-gradient-to-br from-white to-amber-50/70',
    cardBorder: 'border-amber-200/80',
    kickerText: 'text-amber-700',
    btnBg: 'bg-amber-600 hover:bg-amber-700',
    barBg: 'bg-amber-600',
    bannerBg: 'bg-amber-50',
    bannerBorder: 'border-amber-200',
  },
  3: {
    cardBg: 'bg-gradient-to-br from-white to-emerald-50/70',
    cardBorder: 'border-emerald-200/80',
    kickerText: 'text-emerald-700',
    btnBg: 'bg-emerald-700 hover:bg-emerald-800',
    barBg: 'bg-emerald-700',
    bannerBg: 'bg-emerald-50',
    bannerBorder: 'border-emerald-200',
  },
  4: {
    cardBg: 'bg-gradient-to-br from-white to-indigo-50/70',
    cardBorder: 'border-indigo-200/80',
    kickerText: 'text-indigo-700',
    btnBg: 'bg-indigo-600 hover:bg-indigo-700',
    barBg: 'bg-indigo-600',
    bannerBg: 'bg-indigo-50',
    bannerBorder: 'border-indigo-200',
  },
};

const BADGE_CARD_STYLES: Record<string, string> = {
  seedling: 'bg-emerald-50/80 border-emerald-200',
  flame: 'bg-orange-50/80 border-orange-200',
  star: 'bg-amber-50/80 border-amber-200',
  globe: 'bg-sky-50/80 border-sky-200',
  crown: 'bg-indigo-50/80 border-indigo-200',
};

type AppView =
  | 'home'
  | 'stem'
  | 'play'
  | 'level-result'
  | 'final-report'
  | 'leaderboard'
  | 'teacher';

interface LeaderboardEntry {
  id: string;
  name: string;
  studentClass: string;
  score: number;
  maxStreak: number;
  dateLabel: string;
}

interface PersistedState {
  studentName: string;
  studentClass: string;
  studentAbsent: string;
  totalScore: number;
  streak: number;
  maxStreak: number;
  unlockedLevel: number;
  unlockedBadgeIds: string[];
  levelProgress: Record<number, LevelProgressRecord>;
  answerHistory: AnswerRecord[];
  muted: boolean;
  stemExperiments: StemExperimentRecord[];
  stemWorksheet: StemWorksheetState;
}

const STATE_STORAGE_KEY = 'pai_khalifah_state_v1';
const CONFIG_STORAGE_KEY = 'pai_khalifah_config_v1';
const LEADERBOARD_STORAGE_KEY = 'pai_khalifah_leaderboard_v1';

function createInitialState(): PersistedState {
  return {
    studentName: '',
    studentClass: '9A',
    studentAbsent: '',
    totalScore: 0,
    streak: 0,
    maxStreak: 0,
    unlockedLevel: 1,
    unlockedBadgeIds: [],
    levelProgress: {},
    answerHistory: [],
    muted: false,
    stemExperiments: [],
    stemWorksheet: {
      independentVar: '',
      dependentVar: '',
      engineeringDesign: '',
      conclusion: '',
    },
  };
}

function shuffleQuestions(items: ChallengeItem[]): ChallengeItem[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function App() {
  const [config, setConfig] = useState<GameConfig>(() => {
    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as GameConfig;
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_GAME_CONFIG;
  });

  const [gameState, setGameState] = useState<PersistedState>(() => {
    try {
      const saved = localStorage.getItem(STATE_STORAGE_KEY);
      if (saved) return { ...createInitialState(), ...JSON.parse(saved) };
    } catch {
      // Ignore storage errors
    }
    return createInitialState();
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as LeaderboardEntry[];
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [view, setView] = useState<AppView>('home');
  const [formError, setFormError] = useState<string>('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [stemInputs, setStemInputs] = useState<StemSimulationInputs>(DEFAULT_STEM_INPUTS);

  // Active level gameplay state
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const [levelQueue, setLevelQueue] = useState<ChallengeItem[]>([]);
  const [qIndex, setQIndex] = useState<number>(0);
  const [lives, setLives] = useState<number>(config.rules.startingLives);
  const [levelCorrectCount, setLevelCorrectCount] = useState<number>(0);
  const [levelScoreEarned, setLevelScoreEarned] = useState<number>(0);
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
  const [hintsRevealed, setHintsRevealed] = useState<number>(0);
  const [hasAnswered, setHasAnswered] = useState<boolean>(false);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);
  const [mascotMessage, setMascotMessage] = useState<string>('');
  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<BadgeConfig[]>([]);
  const [completedSimSuccess, setCompletedSimSuccess] = useState<boolean>(false);

  // Sync mute & persist state
  useEffect(() => {
    soundFX.setMuted(gameState.muted);
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(gameState));
    } catch {
      // Ignore storage errors
    }
  }, [gameState]);

  const unlockedBadgesList = useMemo(
    () => config.badges.filter((b) => gameState.unlockedBadgeIds.includes(b.id)),
    [config.badges, gameState.unlockedBadgeIds]
  );

  const activeMultiplier = useMemo(() => {
    const sorted = [...config.rules.streakMultipliers].sort(
      (a, b) => b.minStreak - a.minStreak
    );
    for (const rule of sorted) {
      if (gameState.streak >= rule.minStreak) {
        return rule;
      }
    }
    return { minStreak: 0, multiplier: 1, label: 'x1 Normal' };
  }, [config.rules.streakMultipliers, gameState.streak]);

  const allLevelsCompleted = useMemo(
    () => config.levels.every((lvl) => gameState.levelProgress[lvl.id]?.passed),
    [config.levels, gameState.levelProgress]
  );

  const handleUpdateConfig = (next: GameConfig) => {
    setConfig(next);
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleResetDefaultConfig = () => {
    setConfig(DEFAULT_GAME_CONFIG);
    try {
      localStorage.removeItem(CONFIG_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const saveScoreToLeaderboard = (
    name: string,
    studentClass: string,
    score: number,
    maxStreak: number
  ) => {
    if (!name.trim() || score <= 0) return;
    setLeaderboard((prev) => {
      const existingIdx = prev.findIndex(
        (entry) =>
          entry.name.toLowerCase() === name.trim().toLowerCase() &&
          entry.studentClass.toLowerCase() === studentClass.trim().toLowerCase()
      );
      const entry: LeaderboardEntry = {
        id: `${name}-${studentClass}-${Date.now()}`,
        name: name.trim(),
        studentClass: studentClass.trim(),
        score,
        maxStreak,
        dateLabel: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
        }),
      };
      let updated: LeaderboardEntry[];
      if (existingIdx >= 0) {
        updated = prev.map((item, idx) =>
          idx === existingIdx
            ? score >= item.score
              ? entry
              : item
            : item
        );
      } else {
        updated = [...prev, entry];
      }
      const top5 = updated.sort((a, b) => b.score - a.score).slice(0, 5);
      try {
        localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(top5));
      } catch {
        // Ignore
      }
      return top5;
    });
  };

  const startLevel = (levelId: number) => {
    if (!gameState.studentName.trim()) {
      setFormError('Mohon isi Nama Lengkap terlebih dahulu sebelum memulai permainan.');
      const inputEl = document.getElementById('student-name-input');
      inputEl?.focus();
      return;
    }
    setFormError('');
    const levelCfg = config.levels.find((l) => l.id === levelId);
    const questions = shuffleQuestions(
      config.challenges.filter((c) => c.levelId === levelId)
    );
    if (questions.length === 0) return;

    soundFX.playClick();
    setActiveLevelId(levelId);
    setLevelQueue(questions);
    setQIndex(0);
    setLives(config.rules.startingLives);
    setLevelCorrectCount(0);
    setLevelScoreEarned(0);
    setHintsRevealed(0);
    setHasAnswered(false);
    setLastAnswerCorrect(null);
    setNewlyUnlockedBadges([]);
    setCompletedSimSuccess(false);
    setQuestionStartTime(Date.now());
    setMascotMessage(levelCfg?.mascotIntro || 'Ayo kita taklukkan tantangan ini!');
    setView('play');
  };

  const handleRevealHint = () => {
    if (hintsRevealed < 2 && !hasAnswered) {
      soundFX.playClick();
      setHintsRevealed((prev) => prev + 1);
    }
  };

  const handleSubmitAnswer = ({
    isCorrect,
    userSummary,
    correctSummary,
    completedSimulation,
  }: {
    isCorrect: boolean;
    userSummary: string;
    correctSummary: string;
    completedSimulation?: boolean;
  }) => {
    if (hasAnswered) return;
    const currentQ = levelQueue[qIndex];
    if (!currentQ) return;

    const elapsedSec = (Date.now() - questionStartTime) / 1000;
    let earned = 0;
    let nextStreak = gameState.streak;
    let nextMaxStreak = gameState.maxStreak;

    if (isCorrect) {
      soundFX.playCorrect();
      nextStreak = gameState.streak + 1;
      nextMaxStreak = Math.max(gameState.maxStreak, nextStreak);

      // Speed bonus only if answered cleanly without hints
      const speedBonus =
        hintsRevealed === 0 && elapsedSec <= config.rules.speedWindowSeconds
          ? Math.max(
              1,
              Math.round(
                ((config.rules.speedWindowSeconds - elapsedSec) /
                  config.rules.speedWindowSeconds) *
                  config.rules.maxSpeedBonus
              )
            )
          : 0;

      const sortedMult = [...config.rules.streakMultipliers].sort(
        (a, b) => b.minStreak - a.minStreak
      );
      let mult = 1;
      for (const r of sortedMult) {
        if (nextStreak >= r.minStreak) {
          mult = r.multiplier;
          break;
        }
      }

      earned = (config.rules.basePoints + speedBonus) * mult;
      setLevelCorrectCount((prev) => prev + 1);
      setLevelScoreEarned((prev) => prev + earned);
      setMascotMessage(
        nextStreak >= 3
          ? `Luar biasa! Streak ${nextStreak} beruntun — terus jaga semangat amanah!`
          : 'Hebat! Pemahamanmu tentang nilai khalifah semakin mantap.'
      );
    } else {
      soundFX.playWrong();
      nextStreak = 0;
      setLives((prev) => Math.max(0, prev - 1));
      setMascotMessage(
        'Jangan khawatir, salah adalah bagian dari belajar. Baca penjelasannya dengan saksama ya!'
      );
    }

    if (completedSimulation) {
      setCompletedSimSuccess(true);
    }

    const record: AnswerRecord = {
      questionId: currentQ.id,
      levelId: currentQ.levelId,
      concept: currentQ.concept,
      prompt: currentQ.prompt,
      userAnswerSummary: userSummary,
      correctAnswerSummary: correctSummary,
      explanation: currentQ.explanation,
      isCorrect,
      pointsEarned: earned,
      hintsUsed: hintsRevealed,
    };

    const nextBadgeIds = [...gameState.unlockedBadgeIds];
    const unlockedNow: BadgeConfig[] = [];

    const tryUnlockBadge = (id: string) => {
      if (!nextBadgeIds.includes(id)) {
        nextBadgeIds.push(id);
        const found = config.badges.find((b) => b.id === id);
        if (found) unlockedNow.push(found);
      }
    };

    if (nextStreak >= 5) {
      tryUnlockBadge('streak-5');
    }
    if (completedSimulation) {
      tryUnlockBadge('pelindung-bumi');
    }

    if (unlockedNow.length > 0) {
      setNewlyUnlockedBadges((prev) => [...prev, ...unlockedNow]);
    }

    setGameState((prev) => {
      const filteredHistory = prev.answerHistory.filter(
        (item) => item.questionId !== currentQ.id
      );
      return {
        ...prev,
        totalScore: prev.totalScore + earned,
        streak: nextStreak,
        maxStreak: nextMaxStreak,
        unlockedBadgeIds: nextBadgeIds,
        answerHistory: [...filteredHistory, record],
      };
    });

    setHasAnswered(true);
    setLastAnswerCorrect(isCorrect);
  };

  const handleNextQuestion = () => {
    // Check if lives ran out on the just-answered wrong question
    if (lives <= 0) {
      setView('level-result');
      return;
    }

    if (qIndex + 1 < levelQueue.length) {
      setQIndex((prev) => prev + 1);
      setHasAnswered(false);
      setLastAnswerCorrect(null);
      setHintsRevealed(0);
      setQuestionStartTime(Date.now());
      setMascotMessage('Fokus dan cermati setiap kata kunci pada tantangan ini.');
    } else {
      // Level completed!
      const total = levelQueue.length;
      const accuracy = Math.round((levelCorrectCount / total) * 100);
      const levelCfg = config.levels.find((l) => l.id === activeLevelId);
      const threshold = levelCfg?.passingPercent ?? config.rules.passingPercent;
      const passed = accuracy >= threshold;
      const stars = accuracy >= 90 ? 3 : accuracy >= 75 ? 2 : passed ? 1 : 0;

      if (passed) {
        soundFX.playLevelUp();
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3200);
      }

      setGameState((prev) => {
        const nextProgress = { ...prev.levelProgress };
        const existing = nextProgress[activeLevelId];
        nextProgress[activeLevelId] = {
          levelId: activeLevelId,
          passed: Boolean(existing?.passed || passed),
          stars: Math.max(existing?.stars || 0, stars),
          correctCount: Math.max(existing?.correctCount || 0, levelCorrectCount),
          totalCount: total,
          bestAccuracy: Math.max(existing?.bestAccuracy || 0, accuracy),
        };

        const nextUnlockedLevel =
          passed && activeLevelId >= prev.unlockedLevel && activeLevelId < config.levels.length
            ? activeLevelId + 1
            : prev.unlockedLevel;

        const nextBadgeIds = [...prev.unlockedBadgeIds];
        const unlockedNow: BadgeConfig[] = [];
        const addBadge = (id: string) => {
          if (!nextBadgeIds.includes(id)) {
            nextBadgeIds.push(id);
            const found = config.badges.find((b) => b.id === id);
            if (found) unlockedNow.push(found);
          }
        };

        if (passed && activeLevelId === 1) addBadge('pemula');
        if (accuracy === 100) addBadge('tanpa-salah');
        if (completedSimSuccess || (passed && activeLevelId === 3)) addBadge('pelindung-bumi');
        const allDone = config.levels.every((lvl) => nextProgress[lvl.id]?.passed);
        if (allDone) addBadge('khalifah-teladan');

        if (unlockedNow.length > 0) {
          setNewlyUnlockedBadges((cur) => [...cur, ...unlockedNow]);
        }

        saveScoreToLeaderboard(
          prev.studentName,
          prev.studentClass,
          prev.totalScore,
          prev.maxStreak
        );

        return {
          ...prev,
          unlockedLevel: nextUnlockedLevel,
          levelProgress: nextProgress,
          unlockedBadgeIds: nextBadgeIds,
        };
      });

      setView('level-result');
    }
  };

  const handleConfirmFullReset = () => {
    const fresh = createInitialState();
    setGameState(fresh);
    try {
      localStorage.removeItem(STATE_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setShowResetConfirm(false);
    setView('home');
  };

  const handleAddStemExperiment = (
    inputs: StemSimulationInputs,
    outputs: StemSimulationOutputs
  ) => {
    setGameState((prev) => {
      const nextTrial = prev.stemExperiments.length + 1;
      const entry: StemExperimentRecord = {
        id: `exp-${Date.now()}`,
        trialNumber: nextTrial,
        timestamp: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        inputs: { ...inputs },
        outputs: { ...outputs },
        note: '',
      };
      return {
        ...prev,
        stemExperiments: [...prev.stemExperiments, entry],
      };
    });
  };

  const handleDownloadPdf = () => {
    downloadStudentPdfReport({
      config,
      studentName: gameState.studentName || 'Siswa',
      studentClass: gameState.studentClass || '9',
      studentAbsent: gameState.studentAbsent || '-',
      totalScore: gameState.totalScore,
      maxStreak: gameState.maxStreak,
      unlockedBadges: unlockedBadgesList,
      levelProgress: gameState.levelProgress,
      answerHistory: gameState.answerHistory,
      stemExperiments: gameState.stemExperiments,
      stemWorksheet: gameState.stemWorksheet,
    });
  };

  // Concept mastery analytics for Final Report
  const conceptStats = useMemo(() => {
    const map: Record<string, { correct: number; total: number }> = {};
    for (const item of gameState.answerHistory) {
      if (!map[item.concept]) {
        map[item.concept] = { correct: 0, total: 0 };
      }
      map[item.concept].total += 1;
      if (item.isCorrect) map[item.concept].correct += 1;
    }
    return Object.entries(map).map(([concept, stat]) => ({
      concept,
      correct: stat.correct,
      total: stat.total,
      percent: Math.round((stat.correct / stat.total) * 100),
    }));
  }, [gameState.answerHistory]);

  const weakConcepts = useMemo(
    () => conceptStats.filter((c) => c.percent < 70),
    [conceptStats]
  );

  const wrongHistory = useMemo(
    () => gameState.answerHistory.filter((h) => !h.isCorrect),
    [gameState.answerHistory]
  );

  const currentQuestion = levelQueue[qIndex];

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#13211A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-emerald-950/10">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView('home')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight bg-gradient-to-r from-emerald-800 via-teal-700 to-sky-700 bg-clip-text text-transparent whitespace-nowrap shrink-0 text-left"
          >
            {config.topic}
          </button>

          {/* Zone 2: 5 Single-line Nav Links */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => setView('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                view === 'home'
                  ? 'border-emerald-600 text-emerald-800 font-semibold'
                  : 'border-transparent hover:text-emerald-800'
              }`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => setView('stem')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                view === 'stem'
                  ? 'border-sky-600 text-sky-700 font-semibold'
                  : 'border-transparent hover:text-sky-700'
              }`}
            >
              Lab STEM 3D
            </button>
            <button
              type="button"
              onClick={() => setView('final-report')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                view === 'final-report'
                  ? 'border-indigo-600 text-indigo-700 font-semibold'
                  : 'border-transparent hover:text-indigo-700'
              }`}
            >
              Laporan
            </button>
            <button
              type="button"
              onClick={() => setView('leaderboard')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                view === 'leaderboard'
                  ? 'border-amber-500 text-amber-700 font-semibold'
                  : 'border-transparent hover:text-amber-700'
              }`}
            >
              Papan Skor
            </button>
            <button
              type="button"
              onClick={() => setView('teacher')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                view === 'teacher'
                  ? 'border-teal-600 text-teal-800 font-semibold'
                  : 'border-transparent hover:text-teal-800'
              }`}
            >
              Panduan Guru
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                if (view === 'play') {
                  setView('home');
                } else if (allLevelsCompleted) {
                  setView('final-report');
                } else {
                  startLevel(gameState.unlockedLevel);
                }
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs sm:text-sm font-semibold hover:from-emerald-700 hover:to-teal-700 transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              {view === 'play'
                ? 'Peta Level'
                : allLevelsCompleted
                ? 'Lihat Laporan'
                : `Main Level ${gameState.unlockedLevel}`}
            </button>
          </div>
        </div>

        {/* Mobile Secondary Quick Nav (concise single-row) */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto text-xs font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setView('home')}
            className={`px-2 py-1 whitespace-nowrap shrink-0 ${
              view === 'home' ? 'text-emerald-800 font-semibold' : ''
            }`}
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => setView('stem')}
            className={`px-2 py-1 whitespace-nowrap shrink-0 ${
              view === 'stem' ? 'text-emerald-800 font-semibold' : ''
            }`}
          >
            Lab STEM 3D
          </button>
          <button
            type="button"
            onClick={() => setView('final-report')}
            className={`px-2 py-1 whitespace-nowrap shrink-0 ${
              view === 'final-report' ? 'text-emerald-800 font-semibold' : ''
            }`}
          >
            Laporan
          </button>
          <button
            type="button"
            onClick={() => setView('leaderboard')}
            className={`px-2 py-1 whitespace-nowrap shrink-0 ${
              view === 'leaderboard' ? 'text-emerald-800 font-semibold' : ''
            }`}
          >
            Skor
          </button>
          <button
            type="button"
            onClick={() => setView('teacher')}
            className={`px-2 py-1 whitespace-nowrap shrink-0 ${
              view === 'teacher' ? 'text-emerald-800 font-semibold' : ''
            }`}
          >
            Guru
          </button>
        </div>
      </header>

      {/* Workspace Utility Bar (Share, Sound & Reset, outside Header contract) */}
      <div className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-slate-700">{config.schoolName}</span>
          <span aria-hidden="true">·</span>
          <span>{config.gradeAndPhase}</span>
          <span aria-hidden="true">·</span>
          <span>{config.subject}</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            className="inline-flex items-center gap-1.5 text-sky-700 font-medium hover:text-sky-900 py-1 px-2.5 rounded-lg bg-sky-50/80 hover:bg-sky-100/80 border border-sky-200/70 transition-colors whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Bagikan Website</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setGameState((prev) => ({ ...prev, muted: !prev.muted }))
            }
            className="inline-flex items-center gap-1.5 text-amber-800 font-medium hover:text-amber-950 py-1 px-2.5 rounded-lg bg-amber-50/80 hover:bg-amber-100/80 border border-amber-200/70 transition-colors whitespace-nowrap"
          >
            {gameState.muted ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
            <span>{gameState.muted ? 'Suara Bisu' : 'Suara Aktif'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-rose-700 py-1 px-2.5 rounded-lg hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Mulai Ulang</span>
          </button>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* ==================== VIEW: HOME & LEVEL MAP ==================== */}
        {view === 'home' && (
          <>
            {/* Hero 2-Column Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Column: Intro & Student Identity */}
              <div className="lg:col-span-7 bg-gradient-to-br from-white via-white to-sky-50/70 border border-emerald-200/70 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="text-xs font-semibold text-sky-700">
                    Media Pembelajaran Interaktif · {config.estimatedDuration}
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2 leading-tight [text-wrap:balance]">
                    Meneladani Sifat{' '}
                    <span className="bg-gradient-to-r from-emerald-700 via-teal-600 to-sky-600 bg-clip-text text-transparent">
                      {config.topic}
                    </span>
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                    {config.learningObjectives[0]} {config.learningObjectives[2]}
                  </p>

                  {/* Student Identity Fields (No native <form>) */}
                  <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                    <div className="sm:col-span-6">
                      <label
                        htmlFor="student-name-input"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Nama Lengkap Siswa
                      </label>
                      <input
                        id="student-name-input"
                        type="text"
                        value={gameState.studentName}
                        onChange={(e) => {
                          setFormError('');
                          setGameState((prev) => ({
                            ...prev,
                            studentName: e.target.value,
                          }));
                        }}
                        placeholder="Tulis nama lengkapmu..."
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label
                        htmlFor="student-class-select"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Kelas
                      </label>
                      <select
                        id="student-class-select"
                        value={gameState.studentClass}
                        onChange={(e) =>
                          setGameState((prev) => ({
                            ...prev,
                            studentClass: e.target.value,
                          }))
                        }
                        className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                      >
                        {['9A', '9B', '9C', '9D', '9E', '9F', '9G', '9H', '9I'].map(
                          (cls) => (
                            <option key={cls} value={cls}>
                              Kelas {cls}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                    <div className="sm:col-span-3">
                      <label
                        htmlFor="student-absent-input"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        No. Absen
                      </label>
                      <input
                        id="student-absent-input"
                        type="text"
                        inputMode="numeric"
                        value={gameState.studentAbsent}
                        onChange={(e) =>
                          setGameState((prev) => ({
                            ...prev,
                            studentAbsent: e.target.value,
                          }))
                        }
                        placeholder="Contoh: 12"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 font-mono-num focus:border-emerald-700 focus:outline-none"
                      />
                    </div>
                  </div>

                  {formError && (
                    <div className="mt-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                      {formError}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startLevel(gameState.unlockedLevel)}
                    className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold hover:from-emerald-700 hover:to-teal-700 transition-colors whitespace-nowrap shadow-sm"
                  >
                    <Play className="w-4 h-4" />
                    <span>Mulai Level {gameState.unlockedLevel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('stem')}
                    className="min-h-[46px] inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-sky-300 bg-sky-50 text-sky-900 text-sm font-semibold hover:bg-sky-100 transition-colors whitespace-nowrap"
                  >
                    <Box className="w-4 h-4 text-sky-700" />
                    <span>Buka Lab STEM 3D</span>
                  </button>
                  {gameState.answerHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setView('final-report')}
                      className="min-h-[46px] inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-sm font-semibold hover:bg-amber-100 transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4 text-amber-700" />
                      <span>Laporan PDF</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Vibrant Mascot Briefing & Personal Stats */}
              <div className="lg:col-span-5 bg-gradient-to-br from-emerald-700 via-teal-700 to-sky-700 text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center gap-4">
                    <div className="animate-float-slow shrink-0">
                      <MascotAvatar mood="happy" className="w-16 h-16" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-emerald-100">
                        {config.mascotName} · {config.mascotRole}
                      </div>
                      <h2 className="text-lg font-bold text-white">
                        Assalamu’alaikum, Penjaga Bumi!
                      </h2>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-emerald-50/95 leading-relaxed">
                    Dalam 4 level petualangan & Lab STEM 3D ini, kamu akan menguji pemahaman tentang
                    amanah manusia di muka bumi, membedakan <em>islah</em> dan <em>fasad</em>,
                    serta merancang ekosistem sekolah hijau.
                  </p>

                  <div className="mt-5 space-y-2 text-xs text-emerald-50/90">
                    <div>
                      <strong className="text-amber-200">Aturan Poin:</strong> +
                      {config.rules.basePoints} poin per jawaban benar, bonus kecepatan hingga +
                      {config.rules.maxSpeedBonus}, dan pengali streak hingga x3.
                    </div>
                    <div>
                      <strong className="text-amber-200">Tanpa Pengurangan Poin:</strong> Jawaban
                      salah tidak mengurangi poin, hanya mengurangi 1 hati dari{' '}
                      {config.rules.startingLives} nyawa per level.
                    </div>
                  </div>
                </div>

                {/* Clean Tabular Summary Row */}
                <div className="mt-6 pt-5 border-t border-white/20 grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-emerald-100">Skor Total</div>
                    <div className="font-mono-num text-xl font-bold text-white mt-0.5">
                      {gameState.totalScore}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-emerald-100">Streak Terbaik</div>
                    <div className="font-mono-num text-xl font-bold text-amber-300 mt-0.5">
                      {gameState.maxStreak}x
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-emerald-100">Lencana</div>
                    <div className="font-mono-num text-xl font-bold text-sky-200 mt-0.5">
                      {unlockedBadgesList.length}/{config.badges.length}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Interactive Learning Module / Materi Bacaan Khalifatullah Fil 'Ard */}
            <LearningModuleSection
              config={config}
              onOpenStemLab={() => {
                setView('stem');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onStartLevel1={() => startLevel(1)}
            />

            {/* 4 Progressive Levels Grid */}
            <section>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Peta 4 Level Tantangan
                </h2>
                <span className="text-xs text-slate-500">
                  Ambang lulus tiap level: minimal {config.rules.passingPercent}% benar
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {config.levels.map((lvl) => {
                  const unlocked = lvl.id <= gameState.unlockedLevel;
                  const prog = gameState.levelProgress[lvl.id];
                  const qCount = config.challenges.filter((c) => c.levelId === lvl.id).length;
                  const theme = LEVEL_THEMES[lvl.id] || LEVEL_THEMES[3];

                  return (
                    <div
                      key={lvl.id}
                      className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between transition-colors ${
                        unlocked
                          ? `${theme.cardBg} ${theme.cardBorder}`
                          : 'bg-slate-50 border-slate-200 opacity-80'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className={`text-xs font-semibold ${unlocked ? theme.kickerText : 'text-slate-500'}`}>
                            Level {lvl.id} · {qCount} Tantangan
                          </span>
                          {/* Stars Display */}
                          <div className="flex items-center gap-1" aria-label={`Bintang: ${prog?.stars || 0} dari 3`}>
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-4 h-4 ${
                                  (prog?.stars || 0) >= s
                                    ? 'fill-amber-400 text-amber-500'
                                    : 'text-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 mt-1.5">
                          {lvl.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">{lvl.subtitle}</p>
                        <div className="mt-3 text-xs text-slate-500">
                          {lvl.mechanicsSummary}
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-200/70 flex items-center justify-between gap-3">
                        <div className="text-xs text-slate-600">
                          {prog?.passed ? (
                            <span className={`${theme.kickerText} font-semibold`}>
                              Lulus · Terbaik {prog.bestAccuracy}%
                            </span>
                          ) : unlocked ? (
                            <span>Siap dimainkan</span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-500">
                              <Lock className="w-3.5 h-3.5" />
                              Selesaikan Level {lvl.id - 1}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => startLevel(lvl.id)}
                          className={`min-h-[40px] px-4 py-2 rounded-xl text-white text-xs font-semibold disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap ${
                            unlocked ? theme.btnBg : ''
                          }`}
                        >
                          {prog?.passed ? 'Main Lagi' : unlocked ? 'Mulai' : 'Terkunci'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Badges Collection */}
            <section className="bg-white border border-emerald-950/10 rounded-2xl p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h2 className="text-lg font-bold text-slate-900">Koleksi Lencana Teladan</h2>
                <span className="text-xs text-slate-500">
                  {unlockedBadgesList.length} dari {config.badges.length} terbuka
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {config.badges.map((badge) => {
                  const unlocked = gameState.unlockedBadgeIds.includes(badge.id);
                  const unlockedStyle = BADGE_CARD_STYLES[badge.iconType] || 'bg-emerald-50 border-emerald-200';
                  return (
                    <div
                      key={badge.id}
                      className={`p-3.5 rounded-xl border flex sm:flex-col items-center sm:items-start gap-3 transition-colors ${
                        unlocked
                          ? unlockedStyle
                          : 'bg-slate-50/70 border-slate-200 opacity-70'
                      }`}
                    >
                      <BadgeIcon iconType={badge.iconType} unlocked={unlocked} />
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {badge.title}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5 leading-snug">
                          {badge.description}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* ==================== VIEW: ACTIVE GAMEPLAY ==================== */}
        {view === 'play' && currentQuestion && (() => {
          const activeTheme = LEVEL_THEMES[activeLevelId] || LEVEL_THEMES[3];
          return (
          <div className="max-w-4xl mx-auto space-y-5">
            {/* Compact Status Bar */}
            <div className="bg-white border border-emerald-950/10 rounded-2xl p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setView('home')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 py-1.5 px-2.5 rounded-lg hover:bg-slate-100"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Peta</span>
                </button>
                <div className={`text-sm font-semibold ${activeTheme.kickerText}`}>
                  Level {activeLevelId} · Soal{' '}
                  <span className="font-mono-num text-slate-900">
                    {qIndex + 1}/{levelQueue.length}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 text-sm">
                {/* Score */}
                <div className="flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-emerald-700" />
                  <span className="text-slate-500 text-xs">Skor:</span>
                  <span className="font-mono-num font-bold text-slate-900">
                    {gameState.totalScore}
                  </span>
                </div>

                {/* Streak */}
                <div className="flex items-center gap-1.5">
                  <Flame
                    className={`w-4 h-4 ${
                      gameState.streak >= 3 ? 'text-orange-500' : 'text-slate-400'
                    }`}
                  />
                  <span className="text-slate-500 text-xs">Streak:</span>
                  <span className="font-mono-num font-bold text-slate-900">
                    {gameState.streak} ({activeMultiplier.multiplier}x)
                  </span>
                </div>

                {/* Lives */}
                <div className="flex items-center gap-1.5" aria-label={`Nyawa tersisa ${lives} dari ${config.rules.startingLives}`}>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: config.rules.startingLives }).map((_, idx) => (
                      <Heart
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < lives
                            ? 'fill-rose-500 text-rose-500'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-slate-700">
                    {lives}/{config.rules.startingLives}
                  </span>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${activeTheme.barBg}`}
                style={{
                  width: `${Math.round(
                    ((qIndex + (hasAnswered ? 1 : 0)) / levelQueue.length) * 100
                  )}%`,
                }}
              />
            </div>

            {/* Mascot Guidance Banner */}
            <div className={`${activeTheme.bannerBg} border ${activeTheme.bannerBorder} rounded-2xl px-4 py-3 flex items-center gap-3.5`}>
              <MascotAvatar
                mood={
                  lastAnswerCorrect === true
                    ? 'celebrate'
                    : lastAnswerCorrect === false
                    ? 'encourage'
                    : 'idle'
                }
                className="w-12 h-12 shrink-0"
              />
              <div className="text-sm text-slate-800">
                <span className={`font-semibold ${activeTheme.kickerText}`}>{config.mascotName}: </span>
                {mascotMessage}
              </div>
            </div>

            {/* Active Challenge Card */}
            <ChallengeCard
              key={currentQuestion.id}
              challenge={currentQuestion}
              hasAnswered={hasAnswered}
              isCorrect={lastAnswerCorrect}
              hintsRevealed={hintsRevealed}
              onRevealHint={handleRevealHint}
              onSubmitAnswer={handleSubmitAnswer}
              onNext={handleNextQuestion}
            />
          </div>
          );
        })()}

        {/* ==================== VIEW: LEVEL COMPLETE / RETRY ==================== */}
        {view === 'level-result' && (() => {
          const resTheme = LEVEL_THEMES[activeLevelId] || LEVEL_THEMES[3];
          return (
          <div className={`max-w-2xl mx-auto ${resTheme.cardBg} border ${resTheme.cardBorder} rounded-2xl p-6 sm:p-8 text-center shadow-sm animate-pop-in`}>
            {lives <= 0 ? (
              <>
                <div className="flex justify-center">
                  <MascotAvatar mood="encourage" className="w-20 h-20" />
                </div>
                <h1 className="text-2xl font-bold text-slate-900 mt-4">
                  Nyawa Level {activeLevelId} Habis
                </h1>
                <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
                  Tenang, tidak ada poin yang hilang! Ayo ulangi Level {activeLevelId} dengan
                  urutan soal baru agar pemahamanmu makin kuat.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => startLevel(activeLevelId)}
                    className={`min-h-[44px] px-6 py-2.5 rounded-xl text-white text-sm font-semibold ${resTheme.btnBg}`}
                  >
                    Ulangi Level {activeLevelId}
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('home')}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
                  >
                    Kembali ke Peta
                  </button>
                </div>
              </>
            ) : (
              (() => {
                const total = levelQueue.length || 1;
                const acc = Math.round((levelCorrectCount / total) * 100);
                const passed = acc >= config.rules.passingPercent;
                const stars = acc >= 90 ? 3 : acc >= 75 ? 2 : passed ? 1 : 0;

                return (
                  <>
                    <div className="flex justify-center">
                      <MascotAvatar
                        mood={passed ? 'celebrate' : 'encourage'}
                        className="w-20 h-20"
                      />
                    </div>
                    <div className="mt-4 flex justify-center gap-1.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-7 h-7 ${
                            stars >= s
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3">
                      {passed
                        ? `Level ${activeLevelId} Tuntas!`
                        : `Level ${activeLevelId} Belum Memenuhi Ambang Lulus`}
                    </h1>
                    <p className="text-sm text-slate-600 mt-2">
                      Akurasi kamu:{' '}
                      <strong className="font-mono-num text-slate-900">
                        {levelCorrectCount}/{total} ({acc}%)
                      </strong>{' '}
                      · Poin diperoleh di level ini:{' '}
                      <strong className={`font-mono-num ${resTheme.kickerText}`}>
                        +{levelScoreEarned}
                      </strong>
                    </p>

                    {newlyUnlockedBadges.length > 0 && (
                      <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-left">
                        <div className="text-xs font-bold text-amber-900 mb-2">
                          Lencana Baru Terbuka!
                        </div>
                        <div className="space-y-2">
                          {newlyUnlockedBadges.map((b) => (
                            <div key={b.id} className="flex items-center gap-3">
                              <BadgeIcon iconType={b.iconType} unlocked />
                              <div>
                                <div className="text-sm font-semibold text-slate-900">
                                  {b.title}
                                </div>
                                <div className="text-xs text-slate-600">{b.description}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                      {passed && activeLevelId < config.levels.length ? (
                        <button
                          type="button"
                          onClick={() => startLevel(activeLevelId + 1)}
                          className={`min-h-[44px] px-6 py-2.5 rounded-xl text-white text-sm font-semibold ${resTheme.btnBg}`}
                        >
                          Lanjut ke Level {activeLevelId + 1}
                        </button>
                      ) : passed ? (
                        <button
                          type="button"
                          onClick={() => setView('final-report')}
                          className="min-h-[44px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold hover:from-emerald-700 hover:to-teal-700"
                        >
                          Lihat Laporan Akhir & Unduh PDF
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startLevel(activeLevelId)}
                          className={`min-h-[44px] px-6 py-2.5 rounded-xl text-white text-sm font-semibold ${resTheme.btnBg}`}
                        >
                          Coba Lagi Level {activeLevelId}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setView('home')}
                        className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
                      >
                        Peta Level
                      </button>
                    </div>
                  </>
                );
              })()
            )}
          </div>
          );
        })()}

        {/* ==================== VIEW: FINAL REPORT & PDF ==================== */}
        {view === 'final-report' && (
          <div className="space-y-6 animate-pop-in">
            <div className="bg-gradient-to-r from-white via-emerald-50/35 to-indigo-50/45 border border-emerald-200/70 rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-indigo-700">
                    Rekap Capaian Belajar · {config.schoolName}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                    Laporan Hasil {config.topic}
                  </h1>
                  <p className="text-sm text-slate-600 mt-1">
                    Siswa: <strong>{gameState.studentName || 'Belum diisi'}</strong> · Kelas{' '}
                    {gameState.studentClass} · No. Absen {gameState.studentAbsent || '-'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold hover:from-emerald-700 hover:to-teal-700 transition-colors whitespace-nowrap shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Laporan PDF</span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-5 border-t border-slate-200/70">
                <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80">
                  <div className="text-xs font-medium text-emerald-800">Skor Total</div>
                  <div className="font-mono-num text-2xl font-bold text-emerald-900 mt-0.5">
                    {gameState.totalScore}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80">
                  <div className="text-xs font-medium text-amber-800">Streak Terbaik</div>
                  <div className="font-mono-num text-2xl font-bold text-amber-900 mt-0.5">
                    {gameState.maxStreak}x
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-sky-50/80 border border-sky-200/80">
                  <div className="text-xs font-medium text-sky-800">Level Lulus</div>
                  <div className="font-mono-num text-2xl font-bold text-sky-900 mt-0.5">
                    {
                      Object.values(gameState.levelProgress).filter((p) => p.passed)
                        .length
                    }
                    /{config.levels.length}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-indigo-50/80 border border-indigo-200/80">
                  <div className="text-xs font-medium text-indigo-800">Lencana Terbuka</div>
                  <div className="font-mono-num text-2xl font-bold text-indigo-900 mt-0.5">
                    {unlockedBadgesList.length}/{config.badges.length}
                  </div>
                </div>
              </div>
            </div>

            {/* Concept Mastery & Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-emerald-950/10 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4">
                  Penguasaan Per Konsep
                </h2>
                {conceptStats.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Belum ada soal yang dijawab. Mulai bermain dari Level 1 untuk melihat analisis
                    penguasaan konsep.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {conceptStats.map((item) => (
                      <div key={item.concept} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-slate-800">{item.concept}</span>
                          <span className="font-mono-num text-xs font-semibold text-slate-700">
                            {item.correct}/{item.total} ({item.percent}%)
                          </span>
                        </div>
                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.percent >= 85
                                ? 'bg-emerald-600'
                                : item.percent >= 70
                                ? 'bg-sky-600'
                                : item.percent >= 50
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${item.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 bg-white border border-emerald-950/10 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-3">
                  Saran Konsep yang Perlu Diulang
                </h2>
                {gameState.answerHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Selesaikan minimal satu level untuk memperoleh rekomendasi penguatan konsep.
                  </p>
                ) : weakConcepts.length === 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <p className="text-sm text-emerald-950">
                      Seluruh konsep yang kamu kerjakan sudah mencapai ketuntasan di atas 70%.
                      Terus teladani sifat amanah, adil, dan islah dalam keseharian!
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                      <AlertTriangle className="w-4 h-4 text-amber-700" />
                      <span>Disarankan mengulang materi berikut:</span>
                    </div>
                    <ul className="list-disc pl-5 text-sm text-amber-950 space-y-1">
                      {weakConcepts.map((w) => (
                        <li key={w.concept}>{w.concept}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Wrong Answers Review */}
            <div className="bg-white border border-emerald-950/10 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                Pembahasan Soal yang Perlu Dicermati ({wrongHistory.length})
              </h2>
              {wrongHistory.length === 0 ? (
                <p className="text-sm text-slate-600">
                  Belum ada catatan jawaban salah pada riwayat terakhirmu.
                </p>
              ) : (
                <div className="space-y-4">
                  {wrongHistory.map((w, idx) => (
                    <div
                      key={w.questionId}
                      className="p-4 rounded-xl border border-slate-200 bg-[#F8FAF7] space-y-1.5"
                    >
                      <div className="text-xs font-semibold text-emerald-800">
                        {idx + 1}. Level {w.levelId} · {w.concept}
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{w.prompt}</div>
                      <div className="text-xs text-red-700">
                        Jawabanmu: {w.userAnswerSummary} · Kunci: {w.correctAnswerSummary}
                      </div>
                      <p className="text-sm text-slate-700 pt-1">{w.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== VIEW: LOCAL LEADERBOARD ==================== */}
        {view === 'leaderboard' && (
          <div className="max-w-3xl mx-auto bg-gradient-to-br from-white via-white to-amber-50/50 border border-amber-200/80 rounded-2xl p-6 sm:p-8 shadow-sm animate-pop-in">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <div className="text-xs font-semibold text-amber-700">
                  Peringkat Siswa · {config.schoolName}
                </div>
                <h1 className="text-2xl font-bold text-slate-900 mt-0.5">Papan Skor Lokal</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Menampilkan 5 skor tertinggi yang tersimpan di perangkat ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView('home')}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Kembali ke Beranda
              </button>
            </div>

            {leaderboard.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-amber-300/70 bg-amber-50/30 rounded-xl text-sm text-slate-600">
                Belum ada skor tercatat di papan skor lokal. Selesaikan satu level untuk mencatat
                skormu!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-3 pr-4 font-semibold">Peringkat</th>
                      <th className="py-3 pr-4 font-semibold">Nama Siswa</th>
                      <th className="py-3 pr-4 font-semibold">Kelas</th>
                      <th className="py-3 pr-4 font-semibold text-right">Streak</th>
                      <th className="py-3 pr-4 font-semibold text-right">Skor</th>
                      <th className="py-3 font-semibold text-right">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaderboard.map((entry, idx) => {
                      const rowBg =
                        idx === 0
                          ? 'bg-amber-50/70'
                          : idx === 1
                          ? 'bg-sky-50/60'
                          : idx === 2
                          ? 'bg-orange-50/50'
                          : '';
                      const rankColor =
                        idx === 0
                          ? 'text-amber-700'
                          : idx === 1
                          ? 'text-sky-700'
                          : idx === 2
                          ? 'text-orange-700'
                          : 'text-emerald-800';
                      return (
                      <tr key={entry.id} className={rowBg}>
                        <td className={`py-3.5 px-2.5 font-mono-num font-bold ${rankColor}`}>
                          #{idx + 1}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold text-slate-900">
                          {entry.name}
                        </td>
                        <td className="py-3.5 pr-4 text-slate-600">{entry.studentClass}</td>
                        <td className="py-3.5 pr-4 text-right font-mono-num font-semibold text-amber-700">
                          {entry.maxStreak}x
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono-num font-bold text-slate-900">
                          {entry.score}
                        </td>
                        <td className="py-3.5 pr-2.5 text-right text-xs text-slate-500">
                          {entry.dateLabel}
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ==================== VIEW: STEM 3D LAB ==================== */}
        {view === 'stem' && (
          <StemLabPage
            inputs={stemInputs}
            onChangeInputs={setStemInputs}
            experiments={gameState.stemExperiments}
            onAddExperiment={handleAddStemExperiment}
            onClearExperiments={() =>
              setGameState((prev) => ({ ...prev, stemExperiments: [] }))
            }
            worksheet={gameState.stemWorksheet}
            onChangeWorksheet={(nextWs) =>
              setGameState((prev) => ({ ...prev, stemWorksheet: nextWs }))
            }
            onDownloadPdf={handleDownloadPdf}
          />
        )}

        {/* ==================== VIEW: TEACHER GUIDE & EDITOR ==================== */}
        {view === 'teacher' && (
          <TeacherGuideView
            config={config}
            onUpdateConfig={handleUpdateConfig}
            onResetDefaultConfig={handleResetDefaultConfig}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-emerald-950/10 bg-white mt-10">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            {config.schoolName} · {config.subject} · {config.topic}
          </div>
          <div>
            Rujukan: Al-Qur’an al-Karim & Buku Teks PAI SMP Kelas IX Kurikulum Merdeka
          </div>
        </div>
      </footer>

      {/* Celebration Confetti */}
      <ConfettiBurst active={showConfetti} />

      {/* Share Online Website Modal */}
      <ShareWebsiteModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        schoolName={config.schoolName}
        topic={config.topic}
      />

      {/* Reset Confirmation Modal (No window.confirm) */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 bg-slate-950/40 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-lg animate-pop-in">
            <h2 id="reset-dialog-title" className="text-lg font-bold text-slate-900">
              Mulai Ulang Permainan?
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Seluruh skor, lencana, dan progres level pada sesi ini akan direset ke awal. Papan
              skor lokal yang sudah tersimpan tetap aman.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmFullReset}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
              >
                Ya, Mulai Ulang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
