
import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  TrendingDown, 
  FileText, 
  Car,
  Menu,
  X
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: string;
  onNavigate: (view: any) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'faturamento', label: 'Faturamento', icon: Receipt },
    { id: 'despesas', label: 'Despesas', icon: TrendingDown },
    { id: 'relatorios', label: 'Relatórios', icon: FileText },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Mobile Header */}
      <div className="md:hidden bg-blue-700 text-white p-4 flex justify-between items-center shadow-lg sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Car className="w-6 h-6" />
          <span className="font-bold text-lg tracking-tight">Lava Jato Pro</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-0 z-40 transform md:relative md:translate-x-0 transition-transform duration-300 ease-in-out
        w-64 bg-slate-900 text-slate-300 flex flex-col shadow-2xl
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 hidden md:flex items-center gap-3 border-b border-slate-800">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Car className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl text-white tracking-tight">Lava Jato Pro</span>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                  ${active 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                    : 'hover:bg-slate-800 hover:text-white'}
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-6 border-t border-slate-800">
          <p className="text-xs text-slate-500 text-center">
            Sistema desenvolvido por <br/>
            <strong className="text-slate-400">João Layón</strong>
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-x-hidden">
        <header className="hidden md:flex bg-white h-16 items-center px-8 border-b border-slate-200 sticky top-0 z-30">
          <h1 className="text-xl font-semibold text-slate-800 capitalize">
            {currentView}
          </h1>
        </header>

        <div className="flex-1 p-4 md:p-8">
          {children}
        </div>

        <footer className="bg-white border-t border-slate-200 p-4 md:px-8 flex justify-between items-center text-sm text-slate-500">
          <span>&copy; 2024 Lava Jato Pro</span>
          <span className="font-medium text-blue-600">Desenvolvido por João Layón</span>
        </footer>
      </main>
    </div>
  );
};
