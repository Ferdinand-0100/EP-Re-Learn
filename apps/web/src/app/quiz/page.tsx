import Navbar from '@/components/Navbar';
import QuizClient from './QuizClient';

export default function QuizPage() {
  return (
    <div className="relative min-h-screen">
      <Navbar activePage="quiz" />
      <QuizClient />
    </div>
  );
}
