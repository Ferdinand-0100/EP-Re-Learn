'use client';

import { useState } from 'react';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import { PageDecorations, StarIcon } from '@/components/Decorations';

const PLACEHOLDER_QUESTIONS = [
  {
    id: 1,
    prompt: 'What is spaced repetition?',
    options: [
      'Reviewing material at increasing intervals to strengthen memory',
      'Reading the same page ten times in a row',
      'Highlighting text in different colors',
      'Taking notes without looking at the source',
    ],
  },
  {
    id: 2,
    prompt: 'Which algorithm does Re:Learn use for scheduling reviews?',
    options: ['SM-2', 'FSRS', 'Leitner', 'Anki default'],
  },
];

/** Cat face icon used for each option bullet */
function CatBullet() {
  return (
    <span className="mr-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e8c98a] text-[10px]">
      🐱
    </span>
  );
}

export default function QuizPage() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const question = PLACEHOLDER_QUESTIONS[current];
  const total = PLACEHOLDER_QUESTIONS.length;
  const progress = ((current + 1) / total) * 100;

  function handleNext() {
    if (current < total - 1) {
      setCurrent((c) => c + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  }

  function handlePrev() {
    if (current > 0) {
      setCurrent((c) => c - 1);
      setSelected(null);
    }
  }

  if (finished) {
    return <ScoreScreen onRestart={() => { setCurrent(0); setSelected(null); setFinished(false); }} />;
  }

  return (
    <div className="relative min-h-screen">
      <PageDecorations />
      <Navbar activePage="quiz" loggedIn />

      <main className="mx-auto mt-6 max-w-2xl px-4">
        <div className="relative rounded-3xl bg-[#fdf6dc] px-8 py-8 shadow-sm">
          <StarIcon className="absolute left-6 top-6 h-6 w-6 text-[#e8c98a]" />
          <StarIcon className="absolute right-6 bottom-10 h-5 w-5 text-[#e8c98a]" />

          {/* Progress bar */}
          <div className="relative mb-6 h-6 overflow-hidden rounded-full bg-[#e8c98a]">
            <div
              className="h-full rounded-full bg-[#e8603c] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
              {current + 1}/{total}
            </span>
          </div>

          {/* Question */}
          <h2 className="mb-6 text-center font-baloo text-2xl font-bold text-[#8b4513]">
            {question.prompt}
          </h2>

          {/* Options */}
          <div className="flex flex-col gap-3">
            {question.options.map((opt) => (
              <button
                key={opt}
                onClick={() => setSelected(opt)}
                className={`flex items-center rounded-full px-5 py-3 text-left text-sm font-medium transition ${
                  selected === opt
                    ? 'bg-[#e8a96a] text-white shadow-md'
                    : 'bg-[#f5e9b8] text-[#8b4513] hover:bg-[#f0dba8]'
                }`}
              >
                <CatBullet />
                {opt}
              </button>
            ))}
          </div>

          {/* Nav buttons */}
          <div className="mt-8 flex justify-between">
            <button
              onClick={handlePrev}
              disabled={current === 0}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e8a96a] text-white shadow-sm transition hover:bg-[#d4954a] disabled:opacity-40"
            >
              ←
            </button>
            <button
              onClick={handleNext}
              disabled={!selected}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e8a96a] text-white shadow-sm transition hover:bg-[#d4954a] disabled:opacity-40"
            >
              →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function ScoreScreen({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="relative min-h-screen">
      <PageDecorations />
      <Navbar activePage="quiz" loggedIn />

      <main className="mx-auto mt-6 max-w-2xl px-4">
        <div className="relative overflow-hidden rounded-3xl bg-[#fdf6dc] px-10 py-14 shadow-sm">
          <StarIcon className="absolute left-6 top-8 h-7 w-7 text-[#e8c98a]" />
          <StarIcon className="absolute left-16 bottom-10 h-5 w-5 text-[#e8c98a]" />
          <StarIcon className="absolute right-48 bottom-6 h-6 w-6 text-[#e8c98a]" />
          <div className="absolute right-4 bottom-0 w-52">
            <Image src="/Cat_1.png" alt="" width={208} height={208} className="object-contain" />
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="font-baloo text-3xl font-extrabold uppercase tracking-wide text-[#8b4513]">
              Your Score
            </h2>
            <p className="font-baloo text-5xl font-extrabold text-[#e8a96a]">80/100</p>
            <div className="mt-4">
              <button
                onClick={onRestart}
                className="rounded-full bg-[#e8a96a] px-10 py-3 font-semibold text-white shadow-sm transition hover:bg-[#d4954a]"
              >
                Start Again
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
