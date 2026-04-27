/**
 * ============================================================================
 * ESPECIFICACIÓN FRONTEND - MÓDULO COTIZACIÓN
 * Sistema POS One - Flujo de Cotización/Presupuesto
 * ============================================================================
 * 
 * Este módulo es MUY SIMILAR a Facturación pero con diferencias clave:
 * - NO tiene sección de Comprobante (sin punto de venta ni número)
 * - Toolbar simplificada (sin opciones de factura fiscal)
 * - Tabla sin pestañas de Pagos, Descuentos ni Promociones
 * - NO tiene flujo de cobro (solo genera documento de cotización)
 * - Display LED muestra logo de empresa en vez de imagen de producto
 * 
 * REUTILIZAR COMPONENTES DE FACTURACIÓN:
 * - ClienteDropdown (idéntico)
 * - VendedorDropdown (idéntico)
 * - ArticuloSearchPopup (idéntico)
 * - ItemsTable (sin columnas de impuestos internos si no aplica)
 * - LEDDisplay (mismo componente, diferente contenido lateral)
 */

// ============================================================================
// TIPOS E INTERFACES
// ============================================================================

/**
 * Cotización/Presupuesto completo
 */
export interface Cotizacion {
  id: number;
  numero: number;                    // Número correlativo de cotización
  fecha: string;                     // ISO date
  cliente_id: number;
  cliente_razon_social: string;
  vendedor_id: number | null;
  vendedor_nombre: string | null;
  items: ItemCotizacion[];
  subtotal: number;
  descuento_total: number;
  total: number;
  estado: 'PENDIENTE' | 'FACTURADA' | 'ANULADA' | 'VENCIDA';
  vigencia_dias: number;             // Días de validez de la cotización
  fecha_vencimiento: string;         // ISO date
  observaciones: string;
}

/**
 * Item de cotización (similar a ItemFactura pero sin impuestos fiscales)
 */
export interface ItemCotizacion {
  id: number;
  codigo: string;                    // Código del artículo (ej: "P10100")
  articulo: string;                  // Descripción (ej: "Bicicleta mountain bike Mod A202")
  cantidad: number;                  // Cantidad (ej: 2.00)
  precio_unitario: number;           // Precio público (ej: 574.00)
  porcentaje_descuento: number;      // % descuento (ej: 0)
  descuento: number;                 // Monto descuento calculado
  porcentaje_alicuota: number;       // % IVA para cálculo (ej: 21)
  total: number;                     // Total línea (cantidad * precio - descuento)
}

/**
 * Cliente (reutilizar de facturación)
 */
export interface Cliente {
  id: number;
  razon_social: string;
  cuit: string | null;
  condicion_iva: string;
  direccion: string | null;
  telefono: string | null;
  email: string | null;
}

/**
 * Vendedor (reutilizar de facturación)
 */
export interface Vendedor {
  id: number;
  nombre: string;
  login: string;
}

/**
 * Artículo (reutilizar de facturación)
 */
export interface Articulo {
  codigo: string;
  nombre: string;
  precio_publico: number;
  precio_mayorista: number;
  stock_actual: number;
  codigo_rapido: string | null;
}

// ============================================================================
// ESTRUCTURA VISUAL DE LA PANTALLA
// ============================================================================

/**
 * LAYOUT GENERAL DE COTIZACIÓN
 * ============================
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ [■-]  Inicio  EMISION                    Cotizacion - POS One    [_][□][X] │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │                                                                             │
 * │  ┌─────────────┐  ┌──────────────────┐  ┌───────────────────────────────┐  │
 * │  │ Numeración  │  │      Genera      │  │   Acciones   │    Utilizar   │  │
 * │  │             │  │                  │  │              │               │  │
 * │  │     1       │  │ [📄] [📄]        │  │  [🗑️]       │ ☑ Cons.Final  │  │
 * │  │             │  │ Cotiz. Presup.   │  │  Borra       │ ☐ Cod.Barra   │  │
 * │  │             │  │ (F8)   (F10)     │  │  Artículo    │ ☐ Lista May.  │  │
 * │  └─────────────┘  └──────────────────┘  └──────────────┴───────────────┘  │
 * │                                                                             │
 * │  ┌────────────────────────────────────┐  ┌──────────────────┐  ┌─────────┐ │
 * │  │           Mensajes                 │  │                  │  │  [❌]   │ │
 * │  │  <Ctrl><A> Cambia Precios          │  │                  │  │  Salir  │ │
 * │  │  <+> Cliente General               │  │                  │  │  (ESC)  │ │
 * │  └────────────────────────────────────┘  └──────────────────┘  └─────────┘ │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │  [Inicio]  [Factura C.BARRA]  [Cotizacion ★ ×]                              │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │                                                                             │
 * │  Cliente: [CONSUMIDOR FINAL      ▼]     Vendedor: [            ▼]          │
 * │                                                                             │
 * │  Artículo: [                              ]  [■] Código de Barra            │
 * │                                                                             │
 * │  Cantidad: [ 1    ] [✓] [                    ] [▦▦▦]                        │
 * │                                                                             │
 * │                                              ┌───────────────┐ ┌──────────┐│
 * │                                              │ ╔═══════════╗ │ │ 🏢       ││
 * │                                              │ ║  $    0   ║ │ │ company  ││
 * │                                              │ ╚═══════════╝ │ │          ││
 * │                                              └───────────────┘ └──────────┘│
 * │                                                                             │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │  ┌─────────────────────────────────────────────┐ ┌───────────────────────┐ │
 * │  │              Items (F2)                     │ │    Importes (F3)      │ │
 * │  └─────────────────────────────────────────────┴─┴───────────────────────┘ │
 * ├──────┬──────────────────────────┬─────────┬──┬─────────────┬──────┬────────┤
 * │Codigo│        Articulo          │ Cantidad│✓ │Precio Unit. │ %Dto.│ Total  │
 * ├──────┼──────────────────────────┼─────────┼──┼─────────────┼──────┼────────┤
 * │      │                          │         │  │             │      │        │
 * │      │   (tabla vacía)          │         │  │             │      │        │
 * │      │                          │         │  │             │      │        │
 * └──────┴──────────────────────────┴─────────┴──┴─────────────┴──────┴────────┘
 * │                                                                             │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │  [ 0 Items ]                    [          0         ]           [ $ 0,00 ]│
 * └─────────────────────────────────────────────────────────────────────────────┘
 */

// ============================================================================
// DIFERENCIAS CLAVE VS FACTURACIÓN
// ============================================================================

/**
 * COMPARATIVA COTIZACIÓN vs FACTURACIÓN
 * =====================================
 * 
 * SECCIÓN              | FACTURACIÓN                  | COTIZACIÓN
 * ---------------------|------------------------------|---------------------------
 * Comprobante          | B/5/FACTURA (F8)            | NO EXISTE
 * Numeración           | Comprobante + Número         | Solo número correlativo
 * Genera               | Nota Crédito, Cotización,   | Solo Cotización (F8)
 *                      | Nueva Factura, Presupuesto, | y Presupuesto (F10)
 *                      | Factura Manual, Borra Art.  |
 * Acciones             | Completo                     | Solo Borra Artículo
 * Utilizar             | Completo + Código Barra      | Simplificado
 * Mensajes             | Con precios límite           | Solo atajos básicos
 * Cambios              | Convierte Fac., Consulta    | NO EXISTE
 *                      | Cotización, Cons. Continua  |
 * Pestañas tabla       | Items, Pagos, Descuentos,   | Solo Items e Importes
 *                      | Promociones, Importes       |
 * Display lateral      | Imagen de producto           | Logo de empresa
 * Columnas tabla       | Con Imp. Int., Descuento,   | Simplificado sin
 *                      | % Alícuota                   | impuestos internos
 * Flujo de pago        | Modales de pago y vuelto     | NO EXISTE (solo guarda)
 */

// ============================================================================
// COMPONENTES DE LA TOOLBAR
// ============================================================================

/**
 * TOOLBAR DE COTIZACIÓN (Simplificada)
 * ====================================
 * 
 * ┌─────────────┬──────────────────┬─────────────┬─────────────┬──────────────────────────┬─────────┐
 * │ Numeración  │      Genera      │  Acciones   │   Utilizar  │        Mensajes          │         │
 * │             │                  │             │             │                          │         │
 * │     1       │ [📄]      [📄]   │   [🗑️]     │ ☑ Cons.Final│ <Ctrl><A> Cambia Precios │  [❌]   │
 * │             │ Cotizac.  Presup.│   Borra     │ ☐ Cod.Barra │ <+> Cliente General      │  Salir  │
 * │             │ (F8)     (F10)   │   Artículo  │ ☐ Lista May.│                          │  (ESC)  │
 * └─────────────┴──────────────────┴─────────────┴─────────────┴──────────────────────────┴─────────┘
 */

interface ToolbarCotizacionProps {
  numeroCotizacion: number;          // Número correlativo actual
  onGenerarCotizacion: () => void;   // F8 - Genera cotización
  onGenerarPresupuesto: () => void;  // F10 - Genera presupuesto (formato diferente)
  onBorrarArticulo: () => void;      // Elimina artículo seleccionado de la tabla
  consumidorFinal: boolean;          // Checkbox "Consumidor Final"
  onConsumidorFinalChange: (val: boolean) => void;
  codigoBarra: boolean;              // Checkbox "Código de Barra"
  onCodigoBarraChange: (val: boolean) => void;
  listaMayorista: boolean;           // Checkbox "Lista P. Mayorista"
  onListaMayoristaChange: (val: boolean) => void;
  onSalir: () => void;               // ESC - Cierra la cotización
}

/**
 * SECCIÓN NUMERACIÓN
 * ==================
 * A diferencia de Facturación, solo muestra el número correlativo
 * de la cotización actual, sin punto de venta ni tipo de comprobante.
 * 
 * ┌─────────────┐
 * │             │
 * │      1      │  ← Número de cotización en curso
 * │             │
 * │ Numeración  │
 * └─────────────┘
 */

/**
 * SECCIÓN GENERA
 * ==============
 * Solo 2 botones (vs 6+ en Facturación):
 * 
 * ┌──────────────────┐
 * │  [📄]     [📄]   │
 * │ Cotizac. Presup. │
 * │  (F8)    (F10)   │
 * │                  │
 * │      Genera      │
 * └──────────────────┘
 * 
 * - Cotización (F8): Genera documento de cotización estándar
 * - Presupuesto (F10): Similar pero con formato de presupuesto
 *   (puede tener campos adicionales como vigencia, condiciones)
 */

// ============================================================================
// FORMULARIO DE ENTRADA (IDÉNTICO A FACTURACIÓN)
// ============================================================================

/**
 * FORMULARIO SUPERIOR
 * ===================
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │                                                                             │
 * │  Cliente: [CONSUMIDOR FINAL      ▼]     Vendedor: [____________▼]          │
 * │           └─ borde naranja ─────┘                                           │
 * │                                                                             │
 * │  Artículo: [________________________________]  [■] Código de Barra          │
 * │            └─ borde naranja cuando activo ─┘                                │
 * │                                                                             │
 * │  Cantidad: [ 1    ] [✓] [____________________] [▦▦▦]                        │
 * │            │       │    │                     │                             │
 * │            │       │    │                     └─ Botón escáner              │
 * │            │       │    └─ Campo código de barras                           │
 * │            │       └─ Botón confirmar cantidad (verde)                      │
 * │            └─ Input numérico                                                │
 * │                                                                             │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * COMPONENTES REUTILIZABLES DE FACTURACIÓN:
 * - ClienteDropdown
 * - VendedorDropdown
 * - ArticuloSearchPopup (aparece al escribir en Artículo)
 * - CantidadInput
 * - CodigoBarraInput
 */

interface FormularioCotizacionProps {
  // Cliente
  clienteId: number | null;
  clienteNombre: string;
  onClienteChange: (cliente: Cliente) => void;
  
  // Vendedor
  vendedorId: number | null;
  vendedorNombre: string;
  onVendedorChange: (vendedor: Vendedor) => void;
  
  // Artículo (búsqueda)
  articuloBusqueda: string;
  onArticuloBusquedaChange: (texto: string) => void;
  onArticuloSelect: (articulo: Articulo) => void;
  
  // Cantidad
  cantidad: number;
  onCantidadChange: (cantidad: number) => void;
  onConfirmarCantidad: () => void;
  
  // Código de barra
  codigoBarra: string;
  onCodigoBarraChange: (codigo: string) => void;
  onCodigoBarraScan: () => void;
  
  // Modo código de barra activo
  modoCodigoBarra: boolean;
}

// ============================================================================
// DISPLAY LED Y LOGO
// ============================================================================

/**
 * DISPLAY LED + LOGO EMPRESA
 * ==========================
 * 
 * A diferencia de Facturación (que muestra imagen de producto),
 * Cotización muestra el logo de la empresa.
 * 
 * ┌───────────────────────────────────┐ ┌────────────────┐
 * │ ╔═══════════════════════════════╗ │ │                │
 * │ ║                               ║ │ │    🏢         │
 * │ ║      $         0              ║ │ │   company     │
 * │ ║                               ║ │ │                │
 * │ ╚═══════════════════════════════╝ │ │                │
 * └───────────────────────────────────┘ └────────────────┘
 *        Display LED digital                Logo empresa
 * 
 * Estados del display:
 * - "$ 0" cuando no hay items
 * - "$ 1.148,00" (total acumulado) cuando hay items
 * 
 * El logo de empresa se configura en Sistema > Datos Empresa
 */

interface DisplayCotizacionProps {
  total: number;                      // Total de la cotización
  logoEmpresaUrl: string | null;      // URL del logo de empresa
  empresaNombre: string;              // Nombre de empresa (fallback si no hay logo)
}

// ============================================================================
// TABLA DE ITEMS (SIMPLIFICADA)
// ============================================================================

/**
 * TABLA DE ITEMS COTIZACIÓN
 * =========================
 * 
 * Solo 2 pestañas (vs 5 en Facturación):
 * 
 * ┌─────────────────────────────────────────┬───────────────────┐
 * │              Items (F2)                 │   Importes (F3)   │
 * └─────────────────────────────────────────┴───────────────────┘
 * 
 * COLUMNAS DE LA TABLA (simplificadas):
 * ┌────────┬─────────────────────────┬──────────┬───┬──────────────┬───────┬──────────┐
 * │ Codigo │        Articulo         │ Cantidad │ ✓ │ Precio Unit. │ %Dto. │  Total   │
 * ├────────┼─────────────────────────┼──────────┼───┼──────────────┼───────┼──────────┤
 * │ P10100 │ Bicicleta mountain bike │   2,00   │   │   $ 574,00   │   0   │$1.148,00 │
 * │        │ Mod A202                │          │   │              │       │          │
 * └────────┴─────────────────────────┴──────────┴───┴──────────────┴───────┴──────────┘
 * 
 * DIFERENCIA CON FACTURACIÓN:
 * - Sin columna "Imp. Int." (Impuestos Internos)
 * - Sin columna "Descuento" (monto, solo %)
 * - Sin columna "% Alícuota" (IVA visible)
 * - La columna "✓" es para marcar items como revisados
 */

interface TablaItemsCotizacionProps {
  items: ItemCotizacion[];
  itemSeleccionado: number | null;     // ID del item seleccionado
  onItemSelect: (itemId: number) => void;
  onItemDelete: (itemId: number) => void;
  onCantidadEdit: (itemId: number, cantidad: number) => void;
  onDescuentoEdit: (itemId: number, porcentaje: number) => void;
  pestanaActiva: 'items' | 'importes';
  onPestanaChange: (pestana: 'items' | 'importes') => void;
}

/**
 * PESTAÑA ITEMS (F2)
 * ==================
 * Vista principal con detalle de artículos
 * 
 * PESTAÑA IMPORTES (F3)
 * =====================
 * Vista de resumen con subtotales y totales
 * 
 * ┌─────────────────────────────────────────────────────┐
 * │                                                     │
 * │  Subtotal:                            $ 1.148,00    │
 * │  Descuento:                           $     0,00    │
 * │  ─────────────────────────────────────────────────  │
 * │  TOTAL:                               $ 1.148,00    │
 * │                                                     │
 * │  IVA 21% (informativo):               $   199,87    │
 * │  IVA 10.5% (informativo):             $     0,00    │
 * │                                                     │
 * └─────────────────────────────────────────────────────┘
 */

// ============================================================================
// BARRA INFERIOR (STATUS BAR)
// ============================================================================

/**
 * BARRA DE ESTADO INFERIOR
 * ========================
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │  [ 0 Items ]                    [          0         ]           [ $ 0,00 ]│
 * └─────────────────────────────────────────────────────────────────────────────┘
 *       │                                   │                            │
 *       │                                   │                            └─ Total cotización
 *       │                                   └─ Cantidad total de unidades
 *       └─ Contador de líneas/items
 */

interface StatusBarCotizacionProps {
  cantidadItems: number;              // Número de líneas en la tabla
  cantidadUnidades: number;           // Suma de todas las cantidades
  total: number;                      // Total de la cotización
}

// ============================================================================
// FLUJO DE GENERACIÓN DE COTIZACIÓN
// ============================================================================

/**
 * FLUJO: GENERAR COTIZACIÓN (F8)
 * ==============================
 * 
 * 1. Usuario carga items en la cotización
 * 2. Presiona F8 o click en botón "Cotización"
 * 3. Sistema valida:
 *    - Al menos 1 item cargado
 *    - Cliente seleccionado (puede ser Consumidor Final)
 * 4. Sistema genera documento con número correlativo
 * 5. Se puede imprimir o enviar por email
 * 6. Cotización queda en estado "PENDIENTE"
 * 
 * NO HAY FLUJO DE PAGO (a diferencia de Facturación)
 */

/**
 * FLUJO: GENERAR PRESUPUESTO (F10)
 * ================================
 * 
 * Similar a Cotización pero:
 * - Puede incluir campo de vigencia (días)
 * - Puede incluir condiciones comerciales
 * - Formato de impresión diferente
 */

// ============================================================================
// MODAL: CONSULTA COTIZACIONES PENDIENTES
// ============================================================================

/**
 * MODAL CONSULTA COTIZACIÓN
 * =========================
 * 
 * Este modal se accede DESDE FACTURACIÓN para convertir
 * una cotización pendiente en factura.
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │  Cotizaciones Pendientes                                              [X]  │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │  [Buscar por cliente...________________] [🔄 Consultar nuevas]             │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │  Fecha       │ Número        │ Cliente          │ Vendedor  │ Estado │Total│
 * ├──────────────┼───────────────┼──────────────────┼───────────┼────────┼─────┤
 * │  27/09/2021  │ 001-00000001  │ Juan Pérez       │ Carlos S. │PENDIENT│1.148│
 * │  26/09/2021  │ 001-00000002  │ María García     │ Pablo L.  │PENDIENT│  850│
 * │▸ 25/09/2021  │ 001-00000003  │ Pedro Rodríguez  │ Carlos S. │PENDIENT│2.340│ ← seleccionada
 * └──────────────┴───────────────┴──────────────────┴───────────┴────────┴─────┘
 * │                                                                             │
 * │  [ESC]              [🔄 Consultar nuevas cotizaciones]         [Confirmar] │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * Al confirmar:
 * - Modal se cierra
 * - Datos de cotización se cargan en el formulario de facturación
 * - Usuario puede modificar y generar factura
 */

interface ModalConsultaCotizacionProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmar: (cotizacion: Cotizacion) => void;
  cotizaciones: Cotizacion[];
  loading: boolean;
  onRefresh: () => void;
  filtroCliente: string;
  onFiltroClienteChange: (filtro: string) => void;
}

// ============================================================================
// API ENDPOINTS PARA BACKEND
// ============================================================================

/**
 * ENDPOINTS API - COTIZACIÓN
 * ==========================
 * 
 * GET    /api/cotizaciones
 *        Query params: ?estado=PENDIENTE&cliente_id=X&vendedor_id=X
 *        Response: Cotizacion[]
 * 
 * GET    /api/cotizaciones/:id
 *        Response: Cotizacion (con items incluidos)
 * 
 * POST   /api/cotizaciones
 *        Body: { cliente_id, vendedor_id, items[], observaciones }
 *        Response: Cotizacion (con número asignado)
 * 
 * PUT    /api/cotizaciones/:id
 *        Body: { cliente_id?, vendedor_id?, items[]?, observaciones? }
 *        Response: Cotizacion actualizada
 * 
 * DELETE /api/cotizaciones/:id
 *        Response: { success: true }
 * 
 * POST   /api/cotizaciones/:id/convertir-factura
 *        Body: { forma_pago, punto_venta }
 *        Response: Factura (nueva factura generada desde cotización)
 *        Side effect: Cotización pasa a estado FACTURADA
 * 
 * POST   /api/cotizaciones/:id/anular
 *        Response: Cotizacion (con estado ANULADA)
 * 
 * GET    /api/cotizaciones/siguiente-numero
 *        Response: { numero: number }
 */

// ============================================================================
// ATAJOS DE TECLADO
// ============================================================================

/**
 * ATAJOS DE TECLADO - COTIZACIÓN
 * ==============================
 * 
 * F2          → Foco en pestaña Items
 * F3          → Foco en pestaña Importes
 * F8          → Generar Cotización
 * F10         → Generar Presupuesto
 * Ctrl+A      → Cambiar precios (abrir configuración)
 * +           → Seleccionar Cliente General
 * ESC         → Salir / Cerrar modal
 * Enter       → Confirmar acción actual
 * Tab         → Navegar entre campos
 * Delete      → Borrar artículo seleccionado (si hay foco en tabla)
 */

const KEYBOARD_SHORTCUTS_COTIZACION = {
  F2: 'focusTabItems',
  F3: 'focusTabImportes',
  F8: 'generarCotizacion',
  F10: 'generarPresupuesto',
  'Ctrl+A': 'cambiarPrecios',
  '+': 'clienteGeneral',
  'Escape': 'salir',
  'Enter': 'confirmar',
  'Delete': 'borrarArticuloSeleccionado',
} as const;

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

/**
 * ESTRUCTURA DEL COMPONENTE PRINCIPAL
 * ===================================
 * 
 * CotizacionPage
 * ├── ToolbarCotizacion
 * │   ├── SeccionNumeracion
 * │   ├── SeccionGenera
 * │   ├── SeccionAcciones
 * │   ├── SeccionUtilizar
 * │   ├── SeccionMensajes
 * │   └── BotonSalir
 * ├── TabBarModulos (Inicio | Factura C.BARRA | Cotizacion)
 * ├── FormularioCotizacion
 * │   ├── ClienteDropdown (reutilizar)
 * │   ├── VendedorDropdown (reutilizar)
 * │   ├── ArticuloInput
 * │   │   └── ArticuloSearchPopup (reutilizar)
 * │   └── CantidadCodigoBarraInput
 * ├── DisplaySection
 * │   ├── LEDDisplay
 * │   └── LogoEmpresa
 * ├── TablaItemsCotizacion
 * │   ├── TabsContainer (Items | Importes)
 * │   └── DataGrid
 * └── StatusBarCotizacion
 */

interface CotizacionPageState {
  // Datos de la cotización actual
  numeroCotizacion: number;
  clienteId: number | null;
  clienteNombre: string;
  vendedorId: number | null;
  vendedorNombre: string;
  items: ItemCotizacion[];
  
  // Estados de UI
  articuloBusqueda: string;
  cantidad: number;
  codigoBarra: string;
  modoCodigoBarra: boolean;
  itemSeleccionadoId: number | null;
  pestanaActiva: 'items' | 'importes';
  
  // Checkboxes toolbar
  consumidorFinal: boolean;
  usarCodigoBarra: boolean;
  listaMayorista: boolean;
  
  // Totales calculados
  subtotal: number;
  descuentoTotal: number;
  total: number;
  cantidadItems: number;
  cantidadUnidades: number;
  
  // Modales
  showArticuloPopup: boolean;
  showVendedorPopup: boolean;
  
  // Datos empresa
  logoEmpresaUrl: string | null;
  empresaNombre: string;
}

// ============================================================================
// ESTILOS (COLORES DEL SISTEMA ORIGINAL)
// ============================================================================

/**
 * PALETA DE COLORES POS ONE
 * =========================
 * 
 * TOOLBAR Y CABECERA:
 * - Fondo toolbar: #f5f5f5 (gris muy claro)
 * - Borde secciones: #d0d0d0
 * - Fondo sección activa: #ffffff
 * 
 * SIDEBAR (no aplica en cotización standalone):
 * - Fondo: #7a3c2a (marrón rojizo)
 * - Texto: #ffffff
 * 
 * INPUTS:
 * - Borde normal: #c0c0c0
 * - Borde focus/activo: #e67e22 (naranja)
 * - Background: #ffffff
 * 
 * BOTONES:
 * - Salir: #dc2626 (rojo)
 * - Confirmar: #22c55e (verde)
 * - Acción secundaria: #3b82f6 (azul)
 * 
 * TABLA:
 * - Header: #f5f5f5
 * - Row odd: #ffffff
 * - Row even: #fafafa
 * - Row selected: #fff3cd (amarillo claro)
 * - Borde: #e0e0e0
 * 
 * DISPLAY LED:
 * - Fondo: #1a1a1a (casi negro)
 * - Borde: #8b4513 (marrón)
 * - Texto: #00ff00 (verde digital) o #ff6600 (naranja digital)
 * 
 * TABS:
 * - Tab activa: fondo blanco, borde superior naranja
 * - Tab inactiva: fondo gris claro
 */

const COLORES = {
  toolbar: {
    fondo: '#f5f5f5',
    borde: '#d0d0d0',
    seccionActiva: '#ffffff',
  },
  input: {
    borde: '#c0c0c0',
    bordeFocus: '#e67e22',
    fondo: '#ffffff',
  },
  boton: {
    salir: '#dc2626',
    confirmar: '#22c55e',
    accion: '#3b82f6',
  },
  tabla: {
    header: '#f5f5f5',
    rowOdd: '#ffffff',
    rowEven: '#fafafa',
    rowSelected: '#fff3cd',
    borde: '#e0e0e0',
  },
  displayLed: {
    fondo: '#1a1a1a',
    borde: '#8b4513',
    textoVerde: '#00ff00',
    textoNaranja: '#ff6600',
  },
  tab: {
    activa: '#ffffff',
    bordeActiva: '#e67e22',
    inactiva: '#f0f0f0',
  },
} as const;

// ============================================================================
// NOTAS PARA EL DESARROLLADOR FRONTEND
// ============================================================================

/**
 * NOTAS DE IMPLEMENTACIÓN
 * =======================
 * 
 * 1. REUTILIZACIÓN DE COMPONENTES:
 *    - ClienteDropdown, VendedorDropdown, ArticuloSearchPopup son IDÉNTICOS
 *      a los de Facturación. Extraer a /components/shared/
 *    - LEDDisplay es el mismo componente, solo cambia el contenido lateral
 *    - TablaItems puede extender de un componente base
 * 
 * 2. ESTADO GLOBAL:
 *    - Considerar Zustand o Context para compartir estado entre
 *      Facturación y Cotización (cliente seleccionado, vendedor, etc.)
 * 
 * 3. VALIDACIONES:
 *    - Cantidad debe ser > 0
 *    - Al menos 1 item para generar cotización
 *    - Cliente puede ser "Consumidor Final" (ID especial)
 * 
 * 4. FORMATO DE NÚMEROS:
 *    - Miles con punto: 1.148
 *    - Decimales con coma: 1.148,00
 *    - Siempre 2 decimales para precios
 *    - Cantidades pueden ser enteras o con decimales (productos fraccionables)
 * 
 * 5. IMPRESIÓN:
 *    - Cotización tiene formato de impresión diferente a Factura
 *    - Incluir número, fecha, vigencia, condiciones
 *    - Logo de empresa en encabezado
 * 
 * 6. PERSISTENCIA:
 *    - Guardar borrador automático cada X segundos
 *    - Recuperar cotización en progreso al reabrir
 */

export {};
