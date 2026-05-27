import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import AIAssistant from '../components/ai/AIAssistant';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12">
        <Outlet />
      </main>
      <AIAssistant />
    </div>
  );
}
