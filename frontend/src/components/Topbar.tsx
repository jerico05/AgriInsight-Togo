import { Menu, X } from 'lucide-react';
import { useLayout } from '../context/LayoutContext';
import SearchBar from './SearchBar';

export default function Topbar() {
  const { sidebarOpen, toggleSidebar } = useLayout();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center border-b border-gray-200 bg-white px-4 sm:px-5">
      <button
        type="button"
        onClick={toggleSidebar}
        className="mr-2 rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100"
        aria-label={sidebarOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        aria-expanded={sidebarOpen}
      >
        {sidebarOpen ? (
          <X className="h-5 w-5 lg:hidden" strokeWidth={1.75} />
        ) : null}
        <Menu className={`h-5 w-5 ${sidebarOpen ? 'hidden lg:block' : 'block'}`} strokeWidth={1.75} />
      </button>
      <SearchBar />
    </header>
  );
}
