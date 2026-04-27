"use client";

import { useState, useCallback } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { TopToolbar } from "./TopToolbar";
import { Sidebar } from "./Sidebar";
import { TabBar } from "./TabBar";
import { InicioPage } from "./pages/InicioPage";
import { FacturacionPage } from "./pages/FacturacionPage";
import { CotizacionPage } from "./pages/CotizacionPage";
import { CajaPage } from "./pages/CajaPage";
import { ArticulosPage } from "./pages/ArticulosPage";
import { ClientesPage } from "./pages/ClientesPage";
import { PedidoPage } from "./pages/PedidoPage";
import { X, Minus, Square } from "lucide-react";

interface Tab {
  id: string;
  label: string;
  path: string;
  closable?: boolean;
}

const routeLabels: Record<string, string> = {
  "/": "Inicio",
  "/facturacion": "Facturación",
  "/cotizacion": "Cotización",
  "/caja": "Caja",
  "/articulos": "Artículos",
  "/clientes": "Clientes",
  "/stock": "Stock",
};

function AppContent() {
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [tabs, setTabs] = useState<Tab[]>([
    { id: "inicio", label: "Inicio", path: "/", closable: true }
  ]);
  const location = useLocation();
  const navigate = useNavigate();

  // Sync tabs with current route
  const currentPath = location.pathname;
  const activeTab = tabs.find(t => t.path === currentPath)?.id || "inicio";

  const handleNavigate = useCallback((path: string) => {
    const existingTab = tabs.find(t => t.path === path);
    if (!existingTab) {
      const label = routeLabels[path] || path;
      const newTab: Tab = {
        id: path.replace("/", "") || "inicio",
        label,
        path,
        closable: true
      };
      setTabs(prev => [...prev, newTab]);
    }
    navigate(path);
  }, [tabs, navigate]);

  const handleTabClick = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (tab) {
      navigate(tab.path);
    }
  };

  const handleTabClose = (tabId: string) => {
    const tabIndex = tabs.findIndex(t => t.id === tabId);
    if (tabIndex === -1) return;
    
    const newTabs = tabs.filter(t => t.id !== tabId);
    setTabs(newTabs);
    
    // If closing active tab, navigate to the previous tab or first tab
    if (tabs[tabIndex].path === currentPath && newTabs.length > 0) {
      const newIndex = Math.max(0, tabIndex - 1);
      navigate(newTabs[newIndex].path);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#e0e0e0] overflow-hidden">
      {/* Window Title Bar */}
      <div className="h-[28px] bg-gradient-to-r from-[#4a4a4a] to-[#3a3a3a] flex items-center justify-between px-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-[#e07020] rounded-sm flex items-center justify-center">
            <span className="text-white text-[10px] font-bold">P</span>
          </div>
          <span className="text-white text-xs">Inicio - POS One</span>
        </div>
        <div className="flex items-center gap-1">
          <button className="w-6 h-5 flex items-center justify-center hover:bg-[#5a5a5a] rounded-sm">
            <Minus size={12} className="text-[#ccc]" />
          </button>
          <button className="w-6 h-5 flex items-center justify-center hover:bg-[#5a5a5a] rounded-sm">
            <Square size={10} className="text-[#ccc]" />
          </button>
          <button className="w-6 h-5 flex items-center justify-center hover:bg-[#c04040] rounded-sm">
            <X size={14} className="text-[#ccc]" />
          </button>
        </div>
      </div>

      {/* Top Toolbar */}
      <TopToolbar onToggleSidebar={() => setSidebarVisible(!sidebarVisible)} />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarVisible && <Sidebar />}

        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tab Bar */}
          <TabBar
            tabs={tabs}
            activeTab={activeTab}
            onTabClick={handleTabClick}
            onTabClose={handleTabClose}
          />

          {/* Page Content */}
          <div className="flex-1 overflow-hidden bg-white border border-[#c0c0c0]">
            <Routes>
              <Route path="/" element={<InicioPage />} />
              <Route path="/facturacion" element={<FacturacionPage />} />
              <Route path="/cotizacion" element={<CotizacionPage />} />
              <Route path="/caja" element={<CajaPage />} />
              <Route path="/articulos" element={<ArticulosPage />} />
              <Route path="/clientes" element={<ClientesPage />} />
              <Route path="/stock" element={<PedidoPage />} />
              <Route path="*" element={<InicioPage />} />
            </Routes>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="h-[22px] bg-[#f0f0f0] border-t border-[#c0c0c0] flex items-center justify-between px-3 text-[11px] text-[#666]">
        <span>Conectado | Usuario: demo | Empresa: CASE SA</span>
        <span>POS One v1.0 | © 2021</span>
      </div>
    </div>
  );
}

export function POSApp() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
