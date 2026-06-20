import { Outlet } from 'react-router-dom';
import BackendBanner from './BackendBanner';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { LayoutProvider } from '../context/appLayoutContext';
import { useLayout } from '../hooks/useLayout';

function LayoutShell() {
  const { sidebarOpen, isMobile, closeSidebar } = useLayout();

  return (
    <div className="min-h-screen bg-[#f4f5f7]">
      {isMobile && sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-black/40 backdrop-blur-[1px] lg:hidden"
          aria-label="Fermer le menu"
          onClick={closeSidebar}
        />
      )}
      <Sidebar />
      <div
        className={`flex min-h-screen flex-col transition-[margin] duration-300 ease-in-out ${
          sidebarOpen ? 'lg:ml-[17.5rem]' : 'ml-0'
        }`}
      >
        <Topbar />
        <main className="flex-1 p-4 sm:p-6">
          <BackendBanner />
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function Layout() {
  return (
    <LayoutProvider>
      <LayoutShell />
    </LayoutProvider>
  );
}
