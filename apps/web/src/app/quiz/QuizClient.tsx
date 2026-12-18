"use client";

import { useLang } from "@/lib/i18n";
import { useState } from "react";
import Image from "next/image";

type Question = {
  id: string;
  type: "mcq" | "cloze" | "short_answer";
  prompt: string;
  options: string[] | null;
  answer: string;
  acceptedAnswers: string[] | null;
  explanation?: string | null;
};

const QUIZ_SIZE = 10;

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

const isCorrect = (question: Question, given = "") =>
  [question.answer, ...(question.acceptedAnswers ?? [])].some((a) => normalize(a) === normalize(given));

type DueItem = {
  questionId: string;
  due: string;
  state: number;
  question: Question | null;
};

async function loadQuestions(): Promise<{ questions: Question[]; nextDue: string | null }> {
  const res = await fetch(`/api/reviews/due?limit=${QUIZ_SIZE}`, { cache: "no-store" });
  if (!res.ok) throw new Error();
  const data: { items: DueItem[] } = await res.json();

  const questions = data.items
    .map((item) => item.question)
    .filter((q): q is Question => q !== null && q.type !== "short_answer")
    .slice(0, QUIZ_SIZE);

  // Find the earliest future due date among items that weren't included
  // (i.e. all items when questions is empty, to tell the user when to come back)
  const nextDue = questions.length === 0
    ? data.items.reduce<string | null>((min, item) => {
        if (!item.due) return min;
        return min === null || item.due < min ? item.due : min;
      }, null)
    : null;

  return {
    questions: questions.map((q) => ({
      ...q,
      options: q.options ? shuffle(q.options) : null,
    })),
    nextDue,
  };
}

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
  const { lang } = useLang();
  const tx = (id: string, en: string) => (lang === "id" ? id : en);
  const [screen, setScreen] = useState<"start" | "question" | "result" | "review">("start");
  const [current, setCurrent] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [onlyWrong, setOnlyWrong] = useState(true);

  const total = questions.length;
  const question = questions[current];
  const progress = total ? ((current + 1) / total) * 100 : 0;
  const correct = questions.filter((q, i) => isCorrect(q, answers[i])).length;
  const wrongCount = total - correct;
  const score = total ? Math.round((correct / total) * 100) : 0;

  async function start() {
    if (loading) return;
    setLoading(true);
    setMessage("");
    try {
      const { questions: next, nextDue } = await loadQuestions();
      if (next.length === 0) {
        if (nextDue) {
          const formatted = new Date(nextDue).toLocaleDateString(
            lang === "id" ? "id-ID" : "en-US",
            { weekday: "short", month: "short", day: "numeric" },
          );
          setMessage(tx(
            `Semua sudah diulang! Ulang berikutnya: ${formatted}`,
            `All caught up! Next review: ${formatted}`,
          ));
        } else {
          setMessage(tx(
            "Belum ada soal. Simpan halaman lewat ekstensi, lalu tunggu statusnya Siap di Collection.",
            "No cards yet. Save a page with the extension and wait for it to show Ready in Collection.",
          ));
        }
        setScreen("start");
        return;
      }
      setQuestions(next);
      setCurrent(0);
      setAnswers([]);
      setOnlyWrong(true);
      setScreen("question");
    } catch {
      setMessage(tx("Gagal mengambil soal. Coba refresh atau login ulang.", "Could not load cards. Try refreshing or logging in again."));
      setScreen("start");
    } finally {
      setLoading(false);
    }
  }

  function choose(value: string) {
    const next = [...answers];
    next[current] = value;
    setAnswers(next);
  }

  async function saveResults() {
    const results = await Promise.all(
      questions.map((q, i) =>
        fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            questionId: q.id,
            answerGiven: answers[i],
            rating: isCorrect(q, answers[i]) ? 3 : 1,
          }),
        }).catch(() => null),
      ),
    );
    if (results.some((r) => !r?.ok)) setMessage(tx("Sebagian hasil gagal disimpan.", "Some results could not be saved."));
  }

  function goNext() {
    if (current < total - 1) {
      setCurrent(current + 1);
      return;
    }
    setScreen("result");
    saveResults();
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
              {tx("Ulang soal yang sudah waktunya untuk diulang", "Review the questions that are due")}
            </h1>
            <button onClick={start} className={`mt-[7cqh] ${buttonClass}`}>
              {loading ? tx("MEMUAT...", "LOADING...") : tx("MULAI REVIEW", "START REVIEW")}
            </button>
            <p role="status" className="mt-[2cqh] w-[50cqw] text-center text-[length:2.2cqh] font-bold text-red-700">
              {message}
            </p>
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

      {screen === "question" && question && (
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
              {question.type === "cloze" ? (
                <input
                  key={question.id}
                  value={answers[current] ?? ""}
                  onChange={(e) => choose(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && answers[current]?.trim() && goNext()}
                  placeholder={tx("Ketik jawabanmu", "Type your answer")}
                  aria-label="Jawaban"
                  className="h-[9cqh] shrink-0 rounded-full bg-[#FFE3BA] px-[3cqh] text-center text-[length:3cqh] font-bold text-[#C4793C] placeholder-[#C9A58A] shadow-md outline-none focus:ring-4 focus:ring-[#C4793C]/40"
                />
              ) : (
                question.options?.map((option) => (
                  <button
                    key={option}
                    onClick={() => choose(option)}
                    aria-pressed={answers[current] === option}
                    className={`flex min-h-[8cqh] shrink-0 items-center gap-[1.5cqh] rounded-[4cqh] px-[2.2cqh] py-[1cqh] text-left text-[length:3cqh] font-bold shadow-md transition ${
                      answers[current] === option
                        ? "bg-[#C4793C] text-white"
                        : "bg-[#FFE3BA] text-[#C4793C] hover:bg-[#FFD79E]"
                    }`}
                  >
                    <CatIcon />
                    {option}
                  </button>
                ))
              )}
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
            disabled={!answers[current]?.trim()}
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
          <div className="absolute left-[8.2cqw] top-[28cqh] flex w-[50cqw] flex-col items-center">
            <h1 className="text-[length:8cqh] font-extrabold uppercase leading-[1.2] text-[#C4793C]">
              {tx("Skor Kamu", "Your Score")}
            </h1>
            <p className="mt-[2cqh] text-[length:8cqh] font-extrabold leading-[1.2] text-[#FF9642]">
              {score}/100
            </p>
            <button onClick={start} className={`mt-[3cqh] ${buttonClass}`}>
              {loading ? tx("Memuat...", "Loading...") : tx("Ulangi", "Start Again")}
            </button>
            <button onClick={() => setScreen("review")} className={`mt-[2.4cqh] ${buttonClass}`}>
              {tx("Lihat Pembahasan", "See Explanations")}
            </button>
            <p role="status" className="mt-[2cqh] text-[length:2.2cqh] font-bold text-red-700">
              {message}
            </p>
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

      {screen === "review" && (
        <>
          <div className="absolute left-[8cqw] top-[17cqh] flex w-[84cqw] items-center justify-between gap-[2cqw]">
            <div>
              <h1 className="text-[length:5.4cqh] font-extrabold leading-[1.2] text-[#C4793C]">{tx("Pembahasan", "Explanations")}</h1>
              <p className="text-[length:2.4cqh] font-bold text-[#C4793C]">
                {wrongCount === 0 ? tx("Semua jawabanmu benar!", "All your answers are correct!") : tx(`${wrongCount} salah dari ${total} soal`, `${wrongCount} wrong out of ${total} questions`)}
              </p>
            </div>
            <div className="flex items-center gap-[1.5cqh]">
              <button
                onClick={() => setOnlyWrong(!onlyWrong)}
                className="h-[6cqh] rounded-full border-[0.45cqh] border-[#C4793C] bg-[#FFE3BA] px-[2.5cqh] text-[length:2.4cqh] font-bold text-[#C4793C] shadow-md transition hover:scale-105"
              >
                {onlyWrong ? tx("Tampilkan semua", "Show all") : tx("Hanya yang salah", "Wrong only")}
              </button>
              <button
                onClick={() => setScreen("result")}
                className="h-[6cqh] rounded-full border-[0.45cqh] border-[#C4793C] bg-[#FFC773] px-[2.5cqh] text-[length:2.4cqh] font-bold text-[#C4793C] shadow-md transition hover:scale-105"
              >
                {tx("Kembali", "Back")}
              </button>
            </div>
          </div>

          <div className="absolute left-[8cqw] top-[29cqh] flex h-[63cqh] w-[84cqw] flex-col gap-[2cqh] overflow-y-auto pr-[1cqw]">
            {questions.map((q, i) => ({ q, i, ok: isCorrect(q, answers[i]) })).filter(({ ok }) => !onlyWrong || !ok).length === 0 ? (
              <p className="mt-[4cqh] text-center text-[length:3cqh] font-bold text-[#C4793C]">
                {tx("Tidak ada jawaban yang salah. Kerja bagus!", "No wrong answers. Great job!")}
              </p>
            ) : (
              questions
                .map((q, i) => ({ q, i, ok: isCorrect(q, answers[i]) }))
                .filter(({ ok }) => !onlyWrong || !ok)
                .map(({ q, i, ok }) => (
                  <article
                    key={q.id}
                    className={`shrink-0 rounded-[3cqh] border-[0.4cqh] p-[2.4cqh] shadow-md ${
                      ok ? "border-[#7BB26F] bg-[#EAF6E1]" : "border-[#E0796F] bg-[#FDE9E6]"
                    }`}
                  >
                    <p className="text-[length:2.8cqh] font-extrabold leading-[1.4] text-[#C4793C]">
                      {i + 1}. {q.prompt}
                    </p>
                    <p className={`mt-[1.2cqh] text-[length:2.5cqh] font-bold ${ok ? "text-[#2E7D32]" : "text-[#B3261E]"}`}>
                      {ok ? "✓ " : "✗ "}{tx("Jawabanmu: ", "Your answer: ")}
                      {answers[i]?.trim() || tx("(kosong)", "(empty)")}
                    </p>
                    {!ok && (
                      <p className="mt-[0.6cqh] text-[length:2.5cqh] font-bold text-[#2E7D32]">
                        ✓ {tx("Jawaban benar: ", "Correct answer: ")}{q.answer}
                      </p>
                    )}
                    {q.explanation && (
                      <p className="mt-[1.2cqh] text-[length:2.3cqh] leading-[1.45] text-[#8A5A2B]">{q.explanation}</p>
                    )}
                  </article>
                ))
            )}
          </div>
        </>
      )}
    </>
  );
}
