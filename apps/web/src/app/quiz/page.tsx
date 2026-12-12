import Navbar from "@/components/Navbar";
import QuizClient from "./QuizClient";

export default function QuizPage() {
  return (
    <div className="relative h-screen overflow-hidden bg-[#F4F5F0]">
      <div className="absolute inset-x-0 top-0 z-30">
        <Navbar isLoggedIn={true} />
      </div>

      <main className="relative h-screen w-full [container-type:size]">
        <QuizClient />
      </main>
    </div>
  );
}
