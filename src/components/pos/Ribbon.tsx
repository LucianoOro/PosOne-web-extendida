import { useLocation } from "react-router-dom";
import {
  FileCheck,
  Calculator,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  FileText,
  Search,
  Receipt,
  Clock,
  X,
  Save,
  Printer,
  Lock,
  Unlock,
  Edit,
  Trash2,
  FileDown,
  FileUp,
  PlusCircle,
  MinusCircle,
} from "lucide-react";

// ============================================================
// Ribbon Tab definitions
// ============================================================

interface RibbonTab {
  id: string;
  label: string;
  path: string;
}

const ribbonTabs: RibbonTab[] = [
  { id: "inicio", label: "Inicio", path: "/" },
  { id: "facturacion", label: "EMISIÓN", path: "/facturacion" },
  { id: "cotizacion", label: "COTIZACIÓN", path: "/cotizacion" },
  { id: "caja", label: "CAJA", path: "/caja" },
  { id: "articulos", label: "ARTÍCULOS", path: "/articulos" },
  { id: "pedido", label: "PEDIDO", path: "/stock" },
  { id: "consultas", label: "CONSULTAS", path: "/consultas" },
];

// ============================================================
// Toolbar definitions per module
// ============================================================

interface ToolbarButton {
  icon?: React.ReactNode;
  label: string;
  onClick?: () => void;
  variant?: "default" | "primary" | "danger" | "active";
}

interface ToolbarGroup {
  title: string;
  buttons: (ToolbarButton | null)[];  // null = separator
}

function ToolbarBtn({ button, onNavigate }: { button: ToolbarButton; onNavigate: (path: string) => void }) {
  const variantMap: Record<string, string> = {
    default: "text-[#4A3030] hover:bg-[#EDE5E0]",
    primary: "text-[#16A34A] hover:bg-[#E8F5E9]",
    danger: "text-[#B91C1C] hover:bg-[#FEF2F2]",
    active: "text-[#B91C1C] bg-[#FEF2F2] font-semibold",
  };
  const variantClass = variantMap[button.variant ?? "default"] || variantMap.default;

  return (
    <button
      onClick={button.onClick}
      className={`flex flex-col items-center justify-center px-2.5 py-1.5 min-w-[56px] ${variantClass} transition-colors select-none`}
    >
      {button.icon && <span className="mb-0.5">{button.icon}</span>}
      <span className="text-[10px] leading-tight font-medium">{button.label}</span>
    </button>
  );
}

function ToolbarSeparator() {
  return <div className="w-px bg-[#D8CCC8] mx-1 self-stretch" />;
}

// Facturación toolbar groups
function getFacturacionToolbar(navigate: (path: string) => void): ToolbarGroup[] {
  return [
    {
      title: "Comprob.",
      buttons: [
        { icon: <span className="text-lg font-bold text-[#8B1A1B] leading-none">B</span>, label: "0009", variant: "active" },
      ],
    },
    {
      title: "Genera",
      buttons: [
        { icon: <FileCheck size={15} className="text-[#16A34A]" />, label: "Factura", onClick: () => {} },
        { icon: <FileText size={15} className="text-[#B91C1C]" />, label: "N. Crédito", onClick: () => {} },
        { icon: <Calculator size={15} className="text-[#2563EB]" />, label: "Cotización", onClick: () => navigate("/cotizacion") },
      ],
    },
    {
      title: "Utilizar",
      buttons: [
        { icon: <User size={15} className="text-[#6B5B5B]" />, label: "Cons. Final" },
        { icon: <Search size={15} className="text-[#6B5B5B]" />, label: "Cód. Barra" },
        { icon: <FileDown size={15} className="text-[#6B5B5B]" />, label: "Lista Mayor." },
      ],
    },
    {
      title: "Acciones",
      buttons: [
        { icon: <Save size={15} className="text-[#16A34A]" />, label: "Facturar F8" },
        { icon: <Printer size={15} className="text-[#2563EB]" />, label: "Imprimir" },
        null,
        { icon: <X size={15} className="text-[#B91C1C]" />, label: "Cancelar", variant: "danger" },
      ],
    },
  ];
}

// Caja toolbar groups
function getCajaToolbar(navigate: (path: string) => void): ToolbarGroup[] {
  return [
    {
      title: "Acciones",
      buttons: [
        { icon: <Unlock size={15} className="text-[#16A34A]" />, label: "Abrir Caja", onClick: () => {} },
        { icon: <Lock size={15} className="text-[#B91C1C]" />, label: "Cerrar Caja", onClick: () => {} },
        { icon: <FileText size={15} className="text-[#6B5B5B]" />, label: "Cierre Z" },
      ],
    },
    {
      title: "Movimientos",
      buttons: [
        { icon: <PlusCircle size={15} className="text-[#16A34A]" />, label: "Ingreso" },
        { icon: <MinusCircle size={15} className="text-[#D97706]" />, label: "Egreso" },
        { icon: <Receipt size={15} className="text-[#2563EB]" />, label: "Recibos" },
      ],
    },
    {
      title: "Consultas",
      buttons: [
        { icon: <Search size={15} className="text-[#6B5B5B]" />, label: "Movimientos" },
        { icon: <FileDown size={15} className="text-[#6B5B5B]" />, label: "Resumen" },
      ],
    },
  ];
}

// Cotización toolbar
function getCotizacionToolbar(navigate: (path: string) => void): ToolbarGroup[] {
  return [
    {
      title: "Acciones",
      buttons: [
        { icon: <FileText size={15} className="text-[#2563EB]" />, label: "Nueva" },
        { icon: <Clock size={15} className="text-[#D97706]" />, label: "Pendientes" },
      ],
    },
    {
      title: "Operaciones",
      buttons: [
        { icon: <Save size={15} className="text-[#16A34A]" />, label: "Guardar" },
        { icon: <Printer size={15} className="text-[#2563EB]" />, label: "Imprimir" },
        null,
        { icon: <X size={15} className="text-[#B91C1C]" />, label: "Cancelar", variant: "danger" },
      ],
    },
  ];
}

// Artículos toolbar
function getArticulosToolbar(navigate: (path: string) => void): ToolbarGroup[] {
  return [
    {
      title: "Acciones",
      buttons: [
        { icon: <PlusCircle size={15} className="text-[#16A34A]" />, label: "Nuevo" },
        { icon: <Edit size={15} className="text-[#2563EB]" />, label: "Modificar" },
        { icon: <Trash2 size={15} className="text-[#B91C1C]" />, label: "Eliminar", variant: "danger" },
      ],
    },
    {
      title: "Operaciones",
      buttons: [
        { icon: <FileDown size={15} className="text-[#6B5B5B]" />, label: "Importar" },
        { icon: <FileUp size={15} className="text-[#6B5B5B]" />, label: "Exportar" },
      ],
    },
  ];
}

// Pedido/Stock toolbar
function getPedidoToolbar(navigate: (path: string) => void): ToolbarGroup[] {
  return [
    {
      title: "Acciones",
      buttons: [
        { icon: <PlusCircle size={15} className="text-[#16A34A]" />, label: "Nuevo Pedido" },
        { icon: <Edit size={15} className="text-[#2563EB]" />, label: "Modificar" },
      ],
    },
    {
      title: "Operaciones",
      buttons: [
        { icon: <Save size={15} className="text-[#16A34A]" />, label: "Guardar" },
        { icon: <Printer size={15} className="text-[#6B5B5B]" />, label: "Imprimir" },
        { icon: <X size={15} className="text-[#B91C1C]" />, label: "Cancelar", variant: "danger" },
      ],
    },
  ];
}

// Consultas toolbar
function getConsultasToolbar(navigate: (path: string) => void): ToolbarGroup[] {
  return [
    {
      title: "Buscar",
      buttons: [
        { icon: <Search size={15} className="text-[#2563EB]" />, label: "Consultar", onClick: () => window.dispatchEvent(new CustomEvent("ribbon-action", { detail: "consultas:focus-search" })) },
        { icon: <FileDown size={15} className="text-[#6B5B5B]" />, label: "Exportar", onClick: () => window.dispatchEvent(new CustomEvent("ribbon-action", { detail: "consultas:export-csv" })) },
      ],
    },
  ];
}

// Inicio toolbar (simple)
function getInicioToolbar(): ToolbarGroup[] {
  return [
    {
      title: "General",
      buttons: [
        { icon: <FileText size={15} className="text-[#6B5B5B]" />, label: "Factura Electrónica" },
        { icon: <Printer size={15} className="text-[#6B5B5B]" />, label: "Impresora Fiscal" },
      ],
    },
  ];
}

// ============================================================
// Ribbon Component
// ============================================================

interface RibbonProps {
  onNavigate: (path: string) => void;
  onToggleSidebar: () => void;
  sidebarVisible?: boolean;
}

export function Ribbon({ onNavigate, onToggleSidebar, sidebarVisible = true }: RibbonProps) {
  const location = useLocation();
  const currentPath = location.pathname;

  const getToolbarForPath = (path: string): ToolbarGroup[] => {
    switch (path) {
      case "/facturacion": return getFacturacionToolbar(onNavigate);
      case "/caja": return getCajaToolbar(onNavigate);
      case "/cotizacion": return getCotizacionToolbar(onNavigate);
      case "/articulos": return getArticulosToolbar(onNavigate);
      case "/stock": return getPedidoToolbar(onNavigate);
      case "/consultas": return getConsultasToolbar(onNavigate);
      default: return getInicioToolbar();
    }
  };

  const activeGroups = getToolbarForPath(currentPath);

  return (
    <div className="flex-shrink-0">
      {/* Row 1: Ribbon Tab Headers */}
      <div className="bg-[#7A1516] flex items-center px-1 shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
        {/* App Icon */}
        <div className="flex items-center gap-2 pr-3 border-r border-[#9B3030] mr-1">
          <div className="w-6 h-6 bg-[#B91C1C] rounded flex items-center justify-center shadow-sm">
            <span className="text-white text-[11px] font-bold">P1</span>
          </div>
          <span className="text-white/90 text-[12px] font-semibold tracking-tight hidden sm:inline">PosONE</span>
        </div>

        {/* Tab buttons */}
        {ribbonTabs.map(tab => {
          const isActive = currentPath === tab.path || (tab.path !== "/" && currentPath.startsWith(tab.path));
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.path)}
              className={`px-4 py-[7px] text-[12px] font-semibold tracking-wide transition-all ${
                isActive
                  ? "bg-[#FAFAF7] text-[#8B1A1B] border-b-[2px] border-[#F59E0B] shadow-[0_-1px_2px_rgba(0,0,0,0.05)]"
                  : "text-[#D4A8A8] hover:text-white hover:bg-[#8B1A1B] border-b-[2px] border-transparent"
              }`}
            >
              {tab.label}
            </button>
          );
        })}

        {/* Right side buttons */}
        <div className="ml-auto flex items-center gap-0.5">
          <button className="p-1.5 text-[#D4A8A8] hover:text-white hover:bg-[#8B1A1B] transition-colors" title="Ayuda">
            <HelpCircle size={14} />
          </button>
          <button onClick={onToggleSidebar} className="p-1.5 text-[#D4A8A8] hover:text-white hover:bg-[#8B1A1B] transition-colors" title="Alternar menú">
            {sidebarVisible ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
          </button>
        </div>
      </div>

      {/* Row 2: Contextual Toolbar */}
      <div className="bg-gradient-to-b from-[#FAFAF7] to-[#F0EBE8] border-b border-[#C8B8B4]">
        <div className="flex items-stretch min-h-[58px]">
          {activeGroups.map((group, gi) => (
            <div key={gi} className="flex flex-col border-r border-[#D8CCC8]">
              {/* Group buttons */}
              <div className="flex-1 flex items-stretch">
                {group.buttons.map((btn, bi) =>
                  btn === null
                    ? <ToolbarSeparator key={`sep-${gi}-${bi}`} />
                    : <ToolbarBtn key={bi} button={btn} onNavigate={onNavigate} />
                )}
              </div>
              {/* Group label */}
              <div className="text-[10px] text-[#8B7070] text-center border-t border-[#D8CCC8] py-[2px] bg-[#F0EBE8] font-medium px-2">
                {group.title}
              </div>
            </div>
          ))}

          {/* Spacer */}
          <div className="flex-1 bg-gradient-to-b from-[#FAFAF7] to-[#F0EBE8]" />
        </div>
      </div>
    </div>
  );
}