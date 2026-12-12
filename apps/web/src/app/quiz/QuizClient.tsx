"use client";

import { useState } from "react";
import Image from "next/image";

const QUESTIONS = [
  {
    prompt: "Apa yang terjadi jika dua ekor kucing oren bertemu di jalan?",
    options: [
      "Mereka berdiskusi tentang ekonomi global",
      "Mereka saling berbagi satu sel otak (one orange braincell) yang dipakai bergantian",
      "Mereka langsung membuka cabang minimarket baru",
      "Mereka tidur berjajar dengan rapi dan sopan",
    ],
    answer: 1,
  },
  {
    prompt: "Apa itu spaced repetition?",
    options: [
      "Mengulang materi dengan jeda yang makin panjang",
      "Membaca satu halaman sepuluh kali berturut-turut",
      "Menandai teks dengan banyak warna",
      "Mencatat tanpa melihat sumbernya",
    ],
    answer: 0,
  },
  {
    prompt: "Apa itu active recall?",
    options: [
      "Membaca ulang catatan pelan-pelan",
      "Menonton video materi dua kali",
      "Mengingat jawaban tanpa melihat materi",
      "Menyalin isi buku ke catatan",
    ],
    answer: 2,
  },
];

const buttonClass =
  "h-[8.2cqh] w-[42cqh] rounded-full border-[0.65cqh] border-[#C4793C] bg-[#FFC773] text-[length:3.7cqh] font-bold text-[#C4793C] shadow-md transition hover:scale-105";

const arrowClass =
  "absolute top-[82cqh] flex h-[8.2cqh] w-[11.7cqh] items-center justify-center rounded-full border-[0.65cqh] border-[#C4793C] bg-[#FFC773] text-[#C4793C] shadow-md transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100";

function Star({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`absolute fill-[#FFCC86] stroke-[#FFCC86] drop-shadow-md ${className}`}
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <path d="M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.4L12 17l-5.6 3.3 1.4-6.4L3 9.6 9.4 9z" />
    </svg>
  );
}

function Dot({ className }: { className: string }) {
  return <div className={`absolute size-[2.6cqh] rounded-full shadow-md ${className}`} />;
}

function CatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[4.8cqh] shrink-0">
      <path d="M3 3l6 4h6l6-4v13a5 5 0 01-5 5H8a5 5 0 01-5-5z" fill="#E8B988" />
      <path d="M9 12v3M15 12v3" stroke="#C4793C" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Arrow({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-[5.5cqh] fill-current ${flip ? "-scale-x-100" : ""}`}>
      <path d="M10 4L2 11l8 7v-4c6 0 9 1.5 11 6 0-8-4-12-11-12z" />
    </svg>
  );
}

export default function QuizClient() {
  const [screen, setScreen] = useState<"start" | "question" | "result">("start");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const total = QUESTIONS.length;
  const question = QUESTIONS[current];
  const progress = ((current + 1) / total) * 100;
  const correct = QUESTIONS.filter((q, i) => answers[i] === q.answer).length;
  const score = Math.round((correct / total) * 100);

  function start() {
    setCurrent(0);
    setAnswers([]);
    setScreen("question");
  }

  function choose(index: number) {
    const next = [...answers];
    next[current] = index;
    setAnswers(next);
  }

  function goNext() {
    if (current < total - 1) setCurrent(current + 1);
    else setScreen("result");
  }

  return (
    <>
      {screen !== "question" && (
        <div className="absolute left-[-12cqh] top-[62cqh] size-[58cqh] rounded-full bg-[#E0E0C7]" />
      )}

      <section className="absolute left-[4.17cqw] top-[14.08cqh] h-[80.46cqh] w-[91.6cqw] rounded-[4.8cqh] bg-[#FFFFDA] shadow-lg" />

      <Dot className="left-[10.8cqw] top-[12.9cqh] bg-[#FFD6B8]" />
      <Dot className="left-[5.5cqw] top-[71.8cqh] bg-[#FFF07D]" />
      <Star className="left-[2.2cqw] top-[26cqh] size-[7.4cqh] -rotate-12" />
      <Star className="left-[93.2cqw] top-[59.7cqh] size-[9cqh] rotate-12" />

      {screen === "start" && (
        <>
          <div className="absolute left-[8.9cqw] top-[91cqh] size-[25cqh] rounded-full bg-[#D6C1A9]" />
          <div className="absolute inset-x-0 top-[27cqh] flex flex-col items-center">
            <h1 className="w-[62cqw] text-center text-[length:7.6cqh] font-extrabold leading-[1.45] text-[#C4793C]">
              Pertanyaan akan dibuat berdasarkan history domain yang telah kamu simpan
            </h1>
            <button onClick={start} className={`mt-[7cqh] ${buttonClass}`}>
              START QUIZ
            </button>
          </div>
          <Image
            src="/Cat_2.png"
            alt=""
            width={540}
            height={509}
            unoptimized
            className="pointer-events-none absolute right-[-7.4cqh] top-[66.6cqh] z-10 h-auto w-[46cqh]"
          />
        </>
      )}

      {screen === "question" && (
        <>
          <Dot className="left-[81.3cqw] top-[93.3cqh] bg-[#FFD6B8]" />

          <div className="absolute left-[8.75cqw] top-[18.2cqh] h-[3.8cqh] w-[82.5cqw] overflow-hidden rounded-full border-[0.3cqh] border-[#E98F47] bg-white shadow-md">
            <div className="h-full rounded-full bg-[#E98F47] transition-all" style={{ width: `${progress}%` }} />
            <span
              className={`absolute inset-0 flex items-center justify-center text-[length:2.2cqh] font-bold ${
                progress > 50 ? "text-white" : "text-[#E98F47]"
              }`}
            >
              {current + 1}/{total}
            </span>
          </div>

          <div className="absolute left-[18.2cqw] top-[24cqh] flex h-[68cqh] w-[63.6cqw] flex-col">
            <h2 className="flex min-h-[20cqh] items-center justify-center text-center text-[length:5cqh] font-extrabold leading-[1.4] text-[#C4793C]">
              {question.prompt}
            </h2>

            <div className="flex min-h-0 flex-1 flex-col gap-[2.4cqh] overflow-y-auto pb-[1cqh]">
              {question.options.map((option, index) => (
                <button
                  key={option}
                  onClick={() => choose(index)}
                  aria-pressed={answers[current] === index}
                  className={`flex min-h-[8cqh] shrink-0 items-center gap-[1.5cqh] rounded-[4cqh] px-[2.2cqh] py-[1cqh] text-left text-[length:3cqh] font-bold shadow-md transition ${
                    answers[current] === index
                      ? "bg-[#C4793C] text-white"
                      : "bg-[#FFE3BA] text-[#C4793C] hover:bg-[#FFD79E]"
                  }`}
                >
                  <CatIcon />
                  {option}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setCurrent(current - 1)}
            disabled={current === 0}
            aria-label="Sebelumnya"
            className={`left-[6.9cqw] ${arrowClass}`}
          >
            <Arrow />
          </button>
          <button
            onClick={goNext}
            disabled={answers[current] === undefined}
            aria-label="Selanjutnya"
            className={`right-[6.9cqw] ${arrowClass}`}
          >
            <Arrow flip />
          </button>
        </>
      )}

      {screen === "result" && (
        <>
          <div className="absolute left-[8.9cqw] top-[91cqh] size-[25cqh] rounded-full bg-[#D6C1A9]" />
          <Star className="left-[49.5cqw] top-[79.5cqh] size-[9cqh] -rotate-12" />
          <div className="absolute left-[8.2cqw] top-[35.5cqh] flex w-[50cqw] flex-col items-center">
            <h1 className="text-[length:8cqh] font-extrabold uppercase leading-[1.2] text-[#C4793C]">
              Skor Kamu
            </h1>
            <p className="mt-[2cqh] text-[length:8cqh] font-extrabold leading-[1.2] text-[#FF9642]">
              {score}/100
            </p>
            <button onClick={start} className={`mt-[3cqh] ${buttonClass}`}>
              Start Again
            </button>
          </div>
          <Image
            src="/Cat_2.png"
            alt=""
            width={540}
            height={509}
            unoptimized
            className="pointer-events-none absolute right-[-8cqh] top-[16cqh] z-10 h-auto w-[95cqh] max-w-none"
          />
        </>
      )}
    </>
  );
}
