import { useState, useCallback, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Ribbon } from "./Ribbon";
import { Sidebar } from "./Sidebar";
import { TabBar } from "./TabBar";
import { InicioPage } from "./pages/InicioPage";
import { FacturacionPage } from "./pages/FacturacionPage";
import { CotizacionPage } from "./pages/CotizacionPage";
import { CotizacionesPendientesPage } from "./pages/CotizacionesPendientesPage";
import { ConsultasPage } from "./pages/ConsultasPage";
import { CajaPage } from "./pages/CajaPage";
import { ArticulosPage } from "./pages/ArticulosPage";
import { ClientesPage } from "./pages/ClientesPage";
import { PedidoPage } from "./pages/PedidoPage";
import { ErrorBoundary } from "../ErrorBoundary";


interface Tab {
  id: string;
  label: string;
  path: string;
  badge?: string;
  badgeColor?: string;
  closable?: boolean;
}

const routeConfig: Record<string, { label: string; badge?: string; badgeColor?: string }> = {
  "/": { label: "Inicio" },
  "/facturacion": { label: "Emisión Comprobantes", badge: "EMISIÓN", badgeColor: "#c0392b" },
  "/cotizacion": { label: "Cotización", badge: "COT.", badgeColor: "#2563EB" },
  "/cotizaciones-pendientes": { label: "Cotiz. Pendientes" },
  "/consultas": { label: "Consultas" },
  "/caja": { label: "Caja", badge: "CAJA", badgeColor: "#D97706" },
  "/articulos": { label: "Artículos", badge: "ART.", badgeColor: "#EA580C" },
  "/clientes": { label: "Clientes" },
  "/stock": { label: "Stock", badge: "STOCK", badgeColor: "#2563EB" },
};

const routeLabels: Record<string, string> = Object.fromEntries(
  Object.entries(routeConfig).map(([path, cfg]) => [path, cfg.label])
);

// Shared navigation context — both Sidebar and Ribbon call this
export function useNavigation() {
  // This hook is consumed by Sidebar and TopToolbar via props
  // The actual implementation is in AppContent
  return { navigate: null as unknown as (path: string) => void };
}

function AppContent() {
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [tabs, setTabs] = useState<Tab[]>([
    { id: "inicio", label: "Inicio", path: "/", closable: false }
  ]);
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = location.pathname;
  const activeTab = tabs.find(t => t.path === currentPath)?.id || "inicio";
  const activeLabel = routeLabels[currentPath] || "Inicio";

  const handleNavigate = useCallback((path: string) => {
    // "Inicio" siempre usa la tab fija, no crea una nueva
    if (path === "/") {
      navigate("/");
      return;
    }
    const existingTab = tabs.find(t => t.path === path);
    if (!existingTab) {
      const config = routeConfig[path];
      const label = config?.label || path;
      const newTab: Tab = {
        id: path.replace(/\//g, "") || "unknown",
        label,
        path,
        badge: config?.badge,
        badgeColor: config?.badgeColor,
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
    // Nunca cerrar la tab de Inicio
    if (tabId === "inicio") return;
    
    const tabIndex = tabs.findIndex(t => t.id === tabId);
    if (tabIndex === -1) return;
    
    const newTabs = tabs.filter(t => t.id !== tabId);
    setTabs(newTabs);
    
    // Si cerramos la tab activa, navegar a la anterior o a Inicio
    if (tabs[tabIndex].path === currentPath) {
      if (newTabs.length > 0) {
        const newIndex = Math.max(0, tabIndex - 1);
        navigate(newTabs[newIndex].path);
      } else {
        // Si no quedan tabs (no debería pasar), ir a Inicio
        navigate("/");
      }
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT") return;

      switch (e.key) {
        case "F2":
          e.preventDefault();
          handleNavigate("/facturacion");
          break;
        case "F5":
          e.preventDefault();
          handleNavigate("/caja");
          break;
        case "F8":
          e.preventDefault();
          handleNavigate("/facturacion");
          break;
        case "Escape":
          e.preventDefault();
          if (tabs.length > 1 && activeTab !== "inicio") {
            handleTabClose(activeTab);
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPath, activeTab, tabs.length, handleNavigate, handleTabClose]);

  return (
    <div className="flex flex-col h-screen bg-[#e0e0e0] overflow-hidden">
      {/* Ribbon */}
      <Ribbon onNavigate={handleNavigate} onToggleSidebar={() => setSidebarVisible(!sidebarVisible)} sidebarVisible={sidebarVisible} />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarVisible && <Sidebar onNavigate={handleNavigate} />}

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
              <Route path="/cotizaciones-pendientes" element={<CotizacionesPendientesPage />} />
              <Route path="/consultas" element={<ConsultasPage />} />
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
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </BrowserRouter>
  );
}