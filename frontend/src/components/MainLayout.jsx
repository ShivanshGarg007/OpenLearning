import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import GlobalChatBot from './GlobalChatBot';

export default function MainLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-[#F4F0E4]" style={{ fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
      <GlobalChatBot />
    </div>
  );
}
