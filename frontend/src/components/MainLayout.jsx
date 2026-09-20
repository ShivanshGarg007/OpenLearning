import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import GlobalChatBot from './GlobalChatBot';

export default function MainLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-[#F4F0E4]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-[#F4F0E4]">
        <Outlet />
      </main>
      <GlobalChatBot />
    </div>
  );
}
