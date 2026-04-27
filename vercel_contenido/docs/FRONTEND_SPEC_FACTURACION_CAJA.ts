/**
 * ============================================================================
 * DOCUMENTACIÓN DE INTERFAZ - SISTEMA POS ONE
 * Módulos: APERTURA DE CAJA y FACTURACIÓN (EMISIÓN DE COMPROBANTES)
 * ============================================================================
 * 
 * Este archivo documenta la estructura visual y funcional de los módulos
 * principales del sistema POS. Está diseñado para que el desarrollador
 * frontend comprenda cada elemento y pueda conectarlo con el backend.
 * 
 * IMPORTANTE: El diseño debe replicar un sistema de escritorio tradicional
 * estilo Windows Forms - sin gradientes modernos, bordes definidos, colores
 * neutros y funcionalidad densa.
 */

// ============================================================================
// TIPOS Y ESTRUCTURAS DE DATOS
// ============================================================================

/**
 * Estado de la caja registradora
 */
export interface EstadoCaja {
  estado: 'CERRADA' | 'ABIERTA';
  cajeroId: number | null;
  cajeroNombre: string | null;  // "No Definido" cuando no hay cajero
  fechaApertura: string | null; // Formato: "DD/MM/YYYY HH:mm"
  fechaCierre: string | null;
  sucursalId: number;
}

/**
 * Saldos mostrados en la pantalla de Apertura de Caja
 * Todos los valores se muestran con formato "0,00" (coma decimal argentino)
 */
export interface SaldosCaja {
  inicioEfectivo: number;    // Efectivo al inicio
  efectivoReal: number;      // Efectivo real contado
  cuponesReal: number;       // Total de cupones
  ctaCorriente: number;      // Cuenta corriente
  otrosIngresos: number;     // Otros ingresos
  otrosEgresos: number;      // Otros egresos
  presupuestos: number;      // Presupuestos pendientes
  reciboEfectivo: number;    // Recibos en efectivo
  recibCupones: number;      // Recibos con cupones
}

/**
 * Datos para apertura de caja
 */
export interface AperturaCajaData {
  saldoInicial: number;      // Monto inicial en caja
  diferencia: number;        // Diferencia calculada (se muestra en naranja)
}

/**
 * Vendedor del sistema
 */
export interface Vendedor {
  id: number;                // ID numérico (ej: 1001, 1002...)
  nombreLogin: string;       // Nombre para mostrar (ej: "Carlos Silva")
}

/**
 * Cliente del sistema
 */
export interface Cliente {
  id: number;
  denominacion: string;      // Razón social o nombre
  condicionIva: string;      // "Consumidor Final", "Responsable Inscripto", etc.
  cuit: string | null;       // CUIT formateado XX-XXXXXXXX-X
  tipoDocumento: string;     // DNI, CUIT, etc.
  numeroDocumento: string;
}

/**
 * Artículo/Producto del inventario
 */
export interface Articulo {
  codigo: string;            // Código interno (ej: "P10100")
  nombre: string;            // Descripción (ej: "Bicicleta mountain bike Mod A202")
  precioPublico: number;     // Precio de venta al público
  precioMayorista: number;   // Precio mayorista
  stockActual: number;       // Stock disponible (formato: "0,000")
  codigoRapido: string;      // Código rápido para búsqueda
  codigoBarra: string;       // Código de barras
  alicuotaIva: number;       // % de IVA (ej: 21.00)
  impuestosInternos: number; // Impuestos internos
}

/**
 * Item en la factura (línea de detalle)
 */
export interface ItemFactura {
  codigo: string;            // Código del artículo
  articulo: string;          // Nombre/descripción
  cantidad: number;          // Cantidad (formato: "2,00")
  precioUnitario: number;    // Precio unitario (formato: "$ 574,00")
  impInt: number;            // Impuestos internos (formato: "$ 0,00")
  porcDescuento: number;     // % de descuento (ej: 0)
  descuento: number;         // Monto descuento (formato: "$ 0,00")
  porcAlicuota: number;      // % de alícuota IVA (ej: 21,00)
  total: number;             // Total línea (formato: "$ 1.148,00")
}

/**
 * Tipos de comprobante disponibles
 */
export type TipoComprobante = 'FACTURA_A' | 'FACTURA_B' | 'FACTURA_C' | 
                              'NOTA_CREDITO_A' | 'NOTA_CREDITO_B' | 'NOTA_CREDITO_C' |
                              'COTIZACION' | 'PRESUPUESTO';

/**
 * Datos del comprobante actual
 */
export interface Comprobante {
  tipo: TipoComprobante;
  letra: 'A' | 'B' | 'C';    // Letra del comprobante
  puntoVenta: string;        // 4 dígitos (ej: "0009")
  numero: number;            // Número correlativo
  esManual: boolean;         // true si es Factura Manual
}

/**
 * Métodos de pago disponibles
 */
export type MetodoPago = 'EFECTIVO' | 'CTA_CTE' | 'TARJETA_DEBITO' | 
                         'TARJETA_CREDITO' | 'CHEQUE' | 'TRANSFERENCIA';

/**
 * Datos de pago de la factura
 */
export interface DatosPago {
  metodoPago: MetodoPago;
  importeAPagar: number;     // Total a pagar
  descuentoPieFactura: number; // Descuento adicional al final
  nuevoImporteAPagar: number;  // Total - descuento
  pagaCon: number;           // Monto entregado por cliente
  vuelto: number;            // Cambio a devolver
  // Campos adicionales para tarjeta
  cuotas?: number;           // 1-12 cuotas
  lote?: string;
  nroCupon?: string;
  recargoFinanciero?: number; // % de recargo
}


// ============================================================================
// MÓDULO: APERTURA DE CAJA
// ============================================================================

/**
 * PANTALLA: Apertura de Caja
 * Acceso: Menu Principal > Movimientos > Caja (o desde toolbar superior)
 * Tab: Se abre como "Apertura de Caja" junto a "Inicio"
 * 
 * ESTRUCTURA VISUAL:
 * 
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ [Inicio] [Caja]  [Apertura de Caja ✱ ✕]                                 │ <- Tab bar
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │                           TOOLBAR SUPERIOR                               │
 * │ ┌───────────────┐ ┌─────────────────────────────────────────┐ ┌───────┐ │
 * │ │ Cajero Actual │ │              Datos                      │ │Saldos │ │
 * │ │ ─────────────│ │ ────────────────────────────────────────│ │───────│ │
 * │ │ Cajero:      │ │ [Imprimir] [Modifica] [Cajeros]         │ │       │ │
 * │ │ No Definido  │ │    Caja    Lote/Nro   Activos           │ │(tabla)│ │
 * │ │ Apert: / /   │ │            Tarjeta                      │ │       │ │
 * │ │ Cierre: / /  │ │                                         │ │       │ │
 * │ └───────────────┘ └─────────────────────────────────────────┘ └───────┘ │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │                                                                         │
 * │  Estado Actual de Caja: CERRADA                    <- Label centrado    │
 * │  ───────────────────────────────────────────────                        │
 * │  Apertura Unico Cajero en Sucursal                 <- Subtítulo         │
 * │                                                                         │
 * │  Saldo Inicial $                                                        │
 * │  ┌──────────────────────────────────────────────────────────────────┐  │
 * │  │                                                         0,00     │  │ <- Input numérico
 * │  └──────────────────────────────────────────────────────────────────┘  │
 * │                                                                         │
 * │  Diferencia $                                                           │
 * │  ┌──────────────────────────────────────────────────────────────────┐  │
 * │  │                                                         0,00     │  │ <- Readonly, naranja
 * │  └──────────────────────────────────────────────────────────────────┘  │
 * │                                                                         │
 * │                         ┌─────────────────┐                             │
 * │                         │   ✓ Abrir Caja  │                             │ <- Botón grande verde
 * │                         └─────────────────┘                             │
 * │                                                                         │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

/**
 * TOOLBAR DE APERTURA DE CAJA - Sección izquierda "Cajero Actual"
 * Muestra información del cajero y fechas
 */
export interface ToolbarCajeroActual {
  // Labels estáticos con valores dinámicos
  cajero: string;            // "No Definido" o nombre del cajero
  fechaApertura: string;     // "/ /" cuando no hay fecha, o "DD/MM/YYYY"
  fechaCierre: string;       // "/ /" cuando no hay fecha
}

/**
 * TOOLBAR DE APERTURA DE CAJA - Sección central "Datos"
 * Contiene botones de acción
 */
export interface ToolbarDatosCaja {
  // Botones con iconos
  imprimirCaja: {
    icono: 'printer';        // Icono de impresora
    label: 'Imprimir Caja';
    accion: () => void;      // Imprime reporte de caja
  };
  modificaLoteTarjeta: {
    icono: 'credit-card';
    label: ['Modifica Lote', '/ Nro. Tarjeta']; // 2 líneas
    accion: () => void;
  };
  cajerosActivos: {
    icono: 'users';
    label: ['Cajeros', 'Activos'];
    accion: () => void;      // Lista cajeros con caja abierta
  };
}

/**
 * TOOLBAR DE APERTURA DE CAJA - Sección derecha "Saldos"
 * Tabla con todos los saldos de la caja
 * 
 * FORMATO VISUAL:
 * ┌────────────────┬─────────┐
 * │ Inicio Efectivo│   0,00  │
 * │ Efectivo Real  │   0,00  │
 * │ Cupones Real   │   0,00  │
 * ├────────────────┼─────────┤
 * │ Cta. Corriente │   0,00  │
 * │ Otros Ingresos │   0,00  │
 * │ Otros Egresos  │   0,00  │
 * ├────────────────┼─────────┤
 * │ Presupuestos   │   0,00  │
 * │ Recibo Efectivo│   0,00  │
 * │ Recib. Cupones │   0,00  │
 * └────────────────┴─────────┘
 * 
 * Nota: Los valores están alineados a la derecha
 */

/**
 * BOTÓN "Abrir Caja"
 * - Color: Verde con icono de check (✓)
 * - Posición: Centrado en la parte inferior del contenido
 * - Al hacer click: Abre la caja con el saldo inicial indicado
 * - Validación: Solo habilitado si estado de caja es CERRADA
 */


// ============================================================================
// MÓDULO: FACTURACIÓN (EMISIÓN DE COMPROBANTES)
// ============================================================================

/**
 * PANTALLA: Emisión de Comprobantes
 * Acceso: Menu Principal > Movimientos > Facturación
 * Tab: Se abre como "Emision Comprobantes 1" (puede haber múltiples)
 * 
 * Esta es la pantalla más compleja del sistema. Permite crear facturas,
 * notas de crédito, cotizaciones y presupuestos.
 */

/**
 * ESTRUCTURA VISUAL COMPLETA:
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────────┐
 * │ [Inicio ▼] [EMISION]  [Emision Comprobantes 1 ✱ ✕]                              │
 * ├─────────────────────────────────────────────────────────────────────────────────┤
 * │ TOOLBAR SUPERIOR (fondo gris claro)                                             │
 * │ ┌─────────┐ ┌──────────────────────────┐ ┌────────────────┐ ┌─────────────────┐ │
 * │ │Comprob. │ │        Genera            │ │    Utilizar    │ │    Cambios      │ │
 * │ │─────────│ │──────────────────────────│ │────────────────│ │─────────────────│ │
 * │ │ B       │ │[Nota Cred][Fact Manual]  │ │☑ Consumidor F. │ │[Convierte FacA] │ │
 * │ │ 0009    │ │[Cotizacion][Nueva Fact]  │ │☐ Código Barra  │ │[Consult Cotiz]  │ │
 * │ │ ────────│ │[Presupuesto][Borra Art]  │ │☐ Lista P.Mayor │ │                 │ │
 * │ │ 5       │ │          +[FACTURA B]    │ │                │ │ Cons.Continua □ │ │
 * │ │Compr Num│ │                          │ │                │ │                 │ │
 * │ └─────────┘ └──────────────────────────┘ └────────────────┘ └─────────────────┘ │
 * ├─────────────────────────────────────────────────────────────────────────────────┤
 * │ ÁREA DE SELECCIÓN                                                               │
 * │                                                                                 │
 * │  Cliente: [CONSUMIDOR FINAL        ▼]    Vendedor: [Carlos Silva    ▼]         │
 * │                                                                                 │
 * │  Artículo: [________________________▼]   ☐ Código de Barra                     │
 * │                                                                                 │
 * │  Cantidad: [ 1    ] [+] [_______________] [▦▦▦]                                │
 * │                         ^ input barcode    ^ botón escáner                      │
 * │                                                                                 │
 * ├─────────────────────────────────────────────────────────────────────────────────┤
 * │                                                                                 │
 * │                                          ┌──────────────────┐ ┌──────┐         │
 * │                                          │   $ 1148,00      │ │ 🚲   │         │
 * │     (área de trabajo vacía)              │   ═══════════    │ │      │         │
 * │                                          │   Display LED    │ │imagen│         │
 * │                                          └──────────────────┘ └──────┘         │
 * │                                                                                 │
 * ├─────────────────────────────────────────────────────────────────────────────────┤
 * │ TABS INFERIORES                                                                 │
 * │ [Items (F2)] [Pagos (F5)] [Descuentos (F6)] [Promociones (F7)] [Importes (F3)] │
 * ├─────────────────────────────────────────────────────────────────────────────────┤
 * │ TABLA DE ITEMS                                                                  │
 * │ ┌───────┬─────────────────────────────┬────────┬─────────────┬───────┬───────┐ │
 * │ │Codigo │ Articulo                    │Cantidad│Precio Unit. │Imp.Int│ %Dto  │ │
 * │ ├───────┼─────────────────────────────┼────────┼─────────────┼───────┼───────┤ │
 * │ │P10100 │ Bicicleta mountain bike ... │  2,00  │   $ 574,00  │$ 0,00 │   0   │ │
 * │ └───────┴─────────────────────────────┴────────┴─────────────┴───────┴───────┘ │
 * │ Continuación tabla:                                                             │
 * │ ┌──────────┬──────────┬────────┐                                               │
 * │ │Descuento │ % Alicuota│ Total  │                                               │
 * │ ├──────────┼──────────┼────────┤                                               │
 * │ │  $ 0,00  │   21,00  │$1148,00│                                               │
 * │ └──────────┴──────────┴────────┘                                               │
 * ├─────────────────────────────────────────────────────────────────────────────────┤
 * │ BARRA DE TOTALES                                                                │
 * │ [ 1 Items ]                            [ 2,00 ]                     [ $ 1.148,00]│
 * └─────────────────────────────────────────────────────────────────────────────────┘
 */


// ============================================================================
// COMPONENTES DETALLADOS - FACTURACIÓN
// ============================================================================

/**
 * SECCIÓN: Comprobante (esquina superior izquierda)
 * 
 * Muestra el tipo y número de comprobante actual
 * 
 * VISUAL:
 * ┌─────────┐
 * │    B    │  <- Letra grande del comprobante
 * │  0009   │  <- Punto de venta (4 dígitos)
 * │─────────│
 * │    5    │  <- Número de comprobante
 * │Compr Num│  <- Labels
 * └─────────┘
 * 
 * - El fondo tiene borde estilo "sunken" (hundido)
 * - La letra B/A/C está en negrita y grande
 */
export interface SeccionComprobante {
  letra: 'A' | 'B' | 'C';
  puntoVenta: string;        // Formato: "0009"
  numero: number;            // Número correlativo
}

/**
 * SECCIÓN: Genera (toolbar central-izquierda)
 * 
 * Botones para generar diferentes tipos de comprobantes
 * 
 * VISUAL (botones en 2 filas):
 * ┌────────────────────────────────────────┐
 * │ [Nota Crédito(F9)] [Factura Manual]   │
 * │ [Cotización    ]   [Nueva Factura]    │
 * │ [Presupuesto(F10)] [Borra Artículo]   │
 * │            [FACTURA (B)]              │ <- Botón principal más grande
 * └────────────────────────────────────────┘
 * 
 * - Los botones tienen iconos pequeños
 * - El botón FACTURA es más prominente (puede ser azul)
 * - (F9), (F10) son atajos de teclado
 */
export interface SeccionGenera {
  notaCredito: { teclaRapida: 'F9' };
  cotizacion: { teclaRapida: null };
  presupuesto: { teclaRapida: 'F10' };
  facturaManual: { abreModal: 'PtoVentaNroComprobante' };
  nuevaFactura: { limpiaTodo: true };
  borraArticulo: { eliminaSeleccionado: true };
  factura: { esPrincipal: true; letra: 'B' };
}

/**
 * SECCIÓN: Utilizar (toolbar centro-derecha)
 * 
 * Checkboxes que modifican el comportamiento
 * 
 * VISUAL:
 * ┌────────────────────┐
 * │ ☑ Consumidor Final │  <- Checked por defecto
 * │ ☐ Código de Barra  │  <- Habilita input de código de barras
 * │ ☐ Lista P. Mayorista│ <- Usa precios mayoristas
 * └────────────────────┘
 */
export interface SeccionUtilizar {
  consumidorFinal: boolean;  // Si true, cliente = "CONSUMIDOR FINAL"
  codigoBarra: boolean;      // Si true, muestra input de código de barras
  listaPMayorista: boolean;  // Si true, usa precioMayorista en lugar de precioPublico
}

/**
 * SECCIÓN: Mensajes (toolbar)
 * 
 * Muestra información de precios configurados
 * 
 * VISUAL:
 * ┌─────────────────────────┐
 * │ C.Final:$ 5000,00       │  <- Límite para Consumidor Final
 * │ P.Mayor:$ 50000,00      │  <- Límite para precio mayorista
 * │ <Ctrl>+<A>: Cambia Precios │
 * │ <+>: Cliente General    │
 * └─────────────────────────┘
 */

/**
 * SECCIÓN: Cambios (toolbar derecha)
 * 
 * Botones de conversión y consulta
 * 
 * VISUAL:
 * ┌───────────────────────────┐
 * │ [Convierte en Fac. "A"]   │  <- Convierte factura B a A
 * │ [Consulta Cotización]     │  <- Busca cotización previa
 * │                           │
 * │ Cons. Continua [████    ] │  <- Barra de progreso? o toggle
 * └───────────────────────────┘
 */

/**
 * SECCIÓN: Salir (toolbar extremo derecho)
 * 
 * VISUAL:
 * ┌───────┐
 * │  [X]  │  <- Botón rojo de salir
 * │ Act.  │
 * │ Data  │
 * │       │
 * │ Salir │
 * │ (ESC) │
 * └───────┘
 */


// ============================================================================
// ÁREA DE SELECCIÓN (debajo del toolbar)
// ============================================================================

/**
 * DROPDOWN: Cliente
 * 
 * Cuando "Consumidor Final" está marcado:
 * - Muestra "CONSUMIDOR FINAL" en el dropdown
 * - El dropdown está deshabilitado (no se puede cambiar)
 * 
 * Cuando "Consumidor Final" NO está marcado:
 * - El dropdown se habilita
 * - Muestra lista de clientes con formato:
 *   "Denominación - Condición IVA - CUIT"
 * 
 * VISUAL:
 * ┌─────────────────────────────────────┐
 * │ CONSUMIDOR FINAL                 ▼ │
 * └─────────────────────────────────────┘
 */

/**
 * DROPDOWN: Vendedor
 * 
 * Muestra lista de vendedores disponibles
 * Tiene búsqueda integrada
 * 
 * VISUAL del dropdown expandido:
 * ┌─────────────────────────────────────────────────┐
 * │ [___________________] [Buscar]                  │
 * │ ┌───────┬──────────────────────────────────────┐│
 * │ │  ID   │ Nombre Login                         ││
 * │ ├───────┼──────────────────────────────────────┤│
 * │ │ 1001  │ Matias                               ││
 * │ │ 1002  │ Patricia                             ││
 * │ │ 1003  │ Agustina Ponce                       ││
 * │ │ 1004  │ Ricardo Marino                       ││
 * │ │ 1005  │ Claudia Alvez                        ││
 * │ │►1006  │ Carlos Silva          <- Seleccionado││
 * │ │ 1007  │ Daniel Rivero                        ││
 * │ │ 1008  │ Pablo                                ││
 * │ │ 1009  │ PosOne_Test2                         ││
 * │ │ 1010  │ PosOne_Test3                         ││
 * │ │ 1015  │ Seba                                 ││
 * │ └───────┴──────────────────────────────────────┘│
 * │                                      [Vaciar]  │ <- Limpia selección
 * │ [X]                                            │ <- Cierra dropdown
 * └─────────────────────────────────────────────────┘
 * 
 * - La fila seleccionada tiene fondo rosado/rojo claro
 * - "Vaciar" limpia la selección
 */

/**
 * INPUT: Artículo (con búsqueda)
 * 
 * Campo de texto que permite buscar artículos
 * Al escribir, muestra dropdown con resultados filtrados
 * 
 * VISUAL con dropdown de búsqueda:
 * ┌──────────────────────────────────────────────────────────────────┐
 * │ [bici                        ▼]  ARTICULOS <- título naranja    │
 * │ ┌────────┬──────────────────────────┬─────────┬─────────┬──────┐│
 * │ │ Codigo │ Nombre                   │Prec.Púb │P.Mayor. │Stock ││
 * │ ├────────┼──────────────────────────┼─────────┼─────────┼──────┤│
 * │ │ P10100 │ Bicicleta mountain bike..│  574,00 │  483,00 │0,000 ││
 * │ └────────┴──────────────────────────┴─────────┴─────────┴──────┘│
 * └──────────────────────────────────────────────────────────────────┘
 * 
 * Columnas del dropdown:
 * - Codigo: Código del artículo
 * - Nombre: Descripción del producto
 * - Precio Público: Precio de venta
 * - P. Mayorista: Precio mayorista
 * - Stock Actual: Cantidad en stock
 * - Cod. Rapido: (opcional) Código rápido
 */

/**
 * INPUT: Cantidad
 * 
 * Campo numérico para indicar cantidad a agregar
 * 
 * VISUAL:
 * ┌────────┐ ┌───┐ ┌──────────────────┐ ┌─────┐
 * │   1    │ │ + │ │ código de barra  │ │ ▦▦▦ │
 * └────────┘ └───┘ └──────────────────┘ └─────┘
 *     ↑        ↑           ↑                ↑
 *  Cantidad  Agregar   Solo si checkbox   Botón
 *  (número)  artículo  "Código Barra"     escáner
 *                      está marcado
 */


// ============================================================================
// DISPLAY LED (esquina inferior derecha del área de trabajo)
// ============================================================================

/**
 * DISPLAY LED DIGITAL
 * 
 * Muestra el total actual o el tipo de factura
 * Estilo: Display digital rojo sobre fondo negro (como calculadora)
 * 
 * ESTADOS:
 * 1. Sin items: Muestra "F. Manual" (si es factura manual)
 * 2. Con items: Muestra el total "$ 1148,00"
 * 
 * VISUAL:
 * ┌──────────────────────────────┐
 * │  ▄▄▄  ▄   ▄   ▄   ▄▄▄        │
 * │  █ █  █   █   ▄█  █ █  ▄▄▄  │
 * │  ▀▀▀  █   ▀▀▀ █   ▀▀▀  ▀▀▀  │
 * │  $ 1148,00                   │  <- Números estilo LED/7 segmentos
 * └──────────────────────────────┘
 * 
 * A la derecha del display puede aparecer:
 * - Imagen del artículo seleccionado (ej: bicicleta)
 * - Icono de lupa (cuando no hay artículo)
 * - Icono de calculadora/recibo
 */


// ============================================================================
// TABS INFERIORES Y TABLA DE ITEMS
// ============================================================================

/**
 * TABS: Secciones de la factura
 * 
 * VISUAL:
 * ┌───────────┬───────────┬──────────────┬───────────────┬─────────────┐
 * │ Items(F2) │ Pagos(F5) │Descuentos(F6)│Promociones(F7)│Importes(F3) │
 * └───────────┴───────────┴──────────────┴───────────────┴─────────────┘
 * 
 * F2, F5, F6, F7, F3 son teclas rápidas para cambiar de tab
 */
export interface TabsFacturacion {
  items: { teclaRapida: 'F2' };       // Tabla de items (default)
  pagos: { teclaRapida: 'F5' };       // Métodos de pago
  descuentos: { teclaRapida: 'F6' };  // Descuentos generales
  promociones: { teclaRapida: 'F7' }; // Promociones aplicables
  importes: { teclaRapida: 'F3' };    // Resumen de importes
}

/**
 * TABLA DE ITEMS
 * 
 * Muestra todos los artículos agregados a la factura
 * 
 * COLUMNAS:
 * | Codigo | Articulo | Cantidad | Precio Unitario | Imp.Int | %Dto | Descuento | % Alicuota | Total |
 * |--------|----------|----------|-----------------|---------|------|-----------|------------|-------|
 * | P10100 | Bicicleta| 2,00     | $ 574,00        | $ 0,00  | 0    | $ 0,00    | 21,00      |$1148,00|
 * 
 * - La fila seleccionada tiene fondo amarillo/mostaza
 * - Checkbox al inicio de cada fila (para selección múltiple)
 * - Indicador "►" para fila activa
 */

/**
 * BARRA DE TOTALES (footer de la tabla)
 * 
 * VISUAL:
 * ┌─────────────┬────────────────────────────────────┬──────────────┐
 * │   1 Items   │              2,00                  │   $ 1.148,00 │
 * └─────────────┴────────────────────────────────────┴──────────────┘
 *       ↑                        ↑                          ↑
 *  Cantidad items         Total cantidad           Total factura
 */


// ============================================================================
// MODALES / DIÁLOGOS
// ============================================================================

/**
 * MODAL: Punto de Venta y Nro. Comprobante
 * Se abre al hacer click en "Factura Manual"
 * 
 * VISUAL:
 * ┌─────────────────────────────────────────────┐
 * │ Pto.Venta y Nro.Comprobante                │  <- Título con fondo gris
 * ├─────────────────────────────────────────────┤
 * │              FACTURA MANUAL                 │  <- Banner naranja
 * ├─────────────────────────────────────────────┤
 * │                                             │
 * │  Punto de Venta :      ┌──────────────────┐│
 * │                        │       0009       ││  <- Input azul/celeste
 * │                        └──────────────────┘│
 * │                                             │
 * │  Numero de Comprobante:┌──────────────────┐│
 * │                        │         5        ││  <- Input blanco
 * │                        └──────────────────┘│
 * │                                             │
 * │  ┌───────────────────┐  ┌─────────────────┐│
 * │  │        ✗          │  │        ✓        ││  <- Cancelar / Confirmar
 * │  │      (rojo)       │  │     (verde)     ││
 * │  └───────────────────┘  └─────────────────┘│
 * └─────────────────────────────────────────────┘
 * 
 * - Punto de venta: Input de 4 dígitos, fondo celeste
 * - Número: Input numérico
 * - Botones: ✗ Rojo para cancelar, ✓ Verde para confirmar
 */
export interface ModalPtoVentaNroComprobante {
  puntoVenta: string;        // 4 dígitos
  numeroComprobante: number;
  onCancelar: () => void;
  onConfirmar: (puntoVenta: string, numero: number) => void;
}

/**
 * MODAL: Forma de Pago (Confirmación)
 * Se muestra antes de procesar el pago
 * 
 * VISUAL:
 * ┌─────────────────────────────────────────────┐
 * │              FORMA DE PAGO                  │  <- Banner naranja
 * ├─────────────────────────────────────────────┤
 * │                                             │
 * │  Confirma FACTURA en EFECTIVO       ?       │  <- Texto + icono ?
 * │                                     (dorado)│
 * │                                             │
 * │  ┌───────────────────┐  ┌─────────────────┐│
 * │  │        NO         │  │       SI        ││
 * │  │      (gris)       │  │     (gris)      ││
 * │  └───────────────────┘  └─────────────────┘│
 * └─────────────────────────────────────────────┘
 * 
 * - El texto cambia según el método de pago seleccionado
 * - Icono de signo de interrogación dorado a la derecha
 */
export interface ModalConfirmaPago {
  metodoPago: MetodoPago;    // "EFECTIVO", "TARJETA CREDITO", etc.
  tipoComprobante: string;   // "FACTURA", "NOTA CREDITO", etc.
  onNo: () => void;
  onSi: () => void;
}

/**
 * MODAL: Descuento y Vuelto (Pago en Efectivo)
 * Se muestra después de confirmar pago en efectivo
 * 
 * VISUAL:
 * ┌─────────────────────────────────────────────────────────────┐
 * │ Descuento, Vuelto                                          │  <- Título
 * ├─────────────────────────────────────────────────────────────┤
 * │                    EFECTIVO                                 │  <- Banner naranja
 * ├─────────────────────────────────────────────────────────────┤
 * │                                                             │
 * │  Importe a Pagar:         $           1148,00               │  <- Label + valor
 * │                                                             │
 * │  Descuento Pie Factura:   $ ┌──────────────────┐           │
 * │                             │         0        │           │  <- Input editable
 * │                             └──────────────────┘           │
 * │                                                             │
 * │  Nuevo Importe a Pagar:$              1148,00               │  <- Calculado
 * │                                                             │
 * │  PAGA CON:                ┌──────────────────┐    ┌──────┐ │
 * │                           │     $ 0,00       │    │ 💵💵 │ │  <- Imagen billetes
 * │                           │     (naranja)    │    │      │ │
 * │                           └──────────────────┘    └──────┘ │
 * │                                                             │
 * │  VUELTO  :  $                                               │  <- Calculado
 * │                                                             │
 * │  ┌───────────────────┐          ┌─────────────────────────┐│
 * │  │        ✗          │          │            ✓            ││
 * │  │      (rojo)       │          │         (verde)         ││
 * │  └───────────────────┘          └─────────────────────────┘│
 * └─────────────────────────────────────────────────────────────┘
 * 
 * CÁLCULOS:
 * - Nuevo Importe = Importe a Pagar - Descuento Pie Factura
 * - Vuelto = Paga Con - Nuevo Importe (solo si Paga Con >= Nuevo Importe)
 */
export interface ModalDescuentoVuelto {
  importeAPagar: number;
  descuentoPieFactura: number;
  nuevoImporteAPagar: number;  // importeAPagar - descuentoPieFactura
  pagaCon: number;
  vuelto: number;              // pagaCon - nuevoImporteAPagar
  onCancelar: () => void;
  onConfirmar: (datos: DatosPago) => void;
}


// ============================================================================
// FLUJO DE TRABAJO - FACTURACIÓN
// ============================================================================

/**
 * FLUJO TÍPICO DE FACTURACIÓN:
 * 
 * 1. Usuario abre módulo Facturación
 *    → Se crea nueva pestaña "Emision Comprobantes 1"
 *    → Estado inicial: vacío, display muestra "F. Manual" o "$ 0,00"
 * 
 * 2. Configuración inicial
 *    → "Consumidor Final" marcado por defecto
 *    → Seleccionar vendedor del dropdown
 *    → Si no es consumidor final, seleccionar cliente
 * 
 * 3. Agregar artículos
 *    a) Por búsqueda:
 *       - Escribir en campo "Artículo"
 *       - Seleccionar de dropdown de resultados
 *       - Ajustar cantidad
 *       - Click en botón "+" o Enter
 *    b) Por código de barras:
 *       - Marcar checkbox "Código de Barra"
 *       - Escanear o escribir código
 *       - Artículo se agrega automáticamente
 * 
 * 4. Revisar items en tabla
 *    → Ver totales por línea
 *    → Modificar cantidades si necesario
 *    → Eliminar items con "Borra Artículo"
 * 
 * 5. Aplicar descuentos (opcional)
 *    → Tab "Descuentos (F6)"
 *    → Ingresar % de descuento pie de factura
 * 
 * 6. Procesar pago
 *    → Tab "Pagos (F5)" o "Importes (F3)"
 *    → Seleccionar método de pago
 *    → Para efectivo: ingresar monto, calcular vuelto
 *    → Para tarjeta: ingresar cuotas, lote, cupón
 * 
 * 7. Confirmar factura
 *    → Modal "Confirma FACTURA en [MÉTODO]"
 *    → SI → Procesa y emite comprobante
 *    → NO → Vuelve a edición
 * 
 * 8. Post-facturación
 *    → Imprimir ticket/factura
 *    → Limpiar pantalla para siguiente venta
 *    → O continuar con otra venta
 */


// ============================================================================
// FLUJO DE TRABAJO - APERTURA DE CAJA
// ============================================================================

/**
 * FLUJO DE APERTURA DE CAJA:
 * 
 * 1. Usuario accede al módulo Caja
 *    → Estado: "CERRADA"
 *    → Todos los saldos en 0,00
 * 
 * 2. Ingresar saldo inicial
 *    → Campo "Saldo Inicial $"
 *    → Este es el efectivo con el que inicia el día
 * 
 * 3. Verificar diferencia
 *    → "Diferencia $" se calcula automáticamente
 *    → Muestra diferencia entre saldo esperado y real
 *    → En apertura nueva, debe ser 0,00
 * 
 * 4. Abrir caja
 *    → Click en botón verde "Abrir Caja"
 *    → Estado cambia a "ABIERTA"
 *    → Se registra fecha/hora de apertura
 *    → Se habilitan las funciones de facturación
 * 
 * NOTA: No se puede facturar sin caja abierta.
 * El sistema debe validar esto antes de permitir emitir comprobantes.
 */


// ============================================================================
// ESTILOS Y COLORES
// ============================================================================

/**
 * PALETA DE COLORES DEL SISTEMA:
 * 
 * - Sidebar: Marrón rojizo (#7a3c2a aprox)
 * - Toolbar fondo: Gris claro (#f5f5f5)
 * - Bordes: Gris medio (#c0c0c0)
 * - Texto: Negro (#1a1a1a)
 * - Texto secundario: Gris (#666666)
 * - Fila seleccionada tabla: Amarillo mostaza (#e6c84c aprox)
 * - Fila seleccionada dropdown: Rosa/rojo claro (#f5d0d0)
 * - Banners naranjas: Naranja (#e67e22 aprox)
 * - Display LED: Rojo sobre negro (#ff0000 sobre #1a1a1a)
 * - Botón confirmar: Verde
 * - Botón cancelar: Rojo
 * - Input punto de venta: Celeste (#87ceeb aprox)
 * - Diferencia/valores calculados: Naranja (#ff8c00)
 */

/**
 * TIPOGRAFÍA:
 * 
 * - Fuente principal: Sans-serif (Segoe UI, Tahoma, Arial)
 * - Tamaño base: 12-13px (estilo desktop tradicional)
 * - Labels: Normal weight
 * - Valores importantes: Bold
 * - Display LED: Fuente monoespaciada o digital
 */

/**
 * ICONOS UTILIZADOS:
 * 
 * - ✓ Check verde: Confirmar, Abrir
 * - ✗ X roja: Cancelar, Cerrar
 * - + Plus: Agregar
 * - 🔍 Lupa: Buscar
 * - 🖨️ Impresora: Imprimir
 * - 📄 Documento: Factura
 * - 💳 Tarjeta: Pagos con tarjeta
 * - 💵 Billete: Efectivo
 * - ? Interrogación: Confirmación
 */


// ============================================================================
// ATAJOS DE TECLADO
// ============================================================================

/**
 * TECLAS RÁPIDAS:
 * 
 * - F2: Tab Items
 * - F3: Tab Importes
 * - F5: Tab Pagos
 * - F6: Tab Descuentos
 * - F7: Tab Promociones
 * - F9: Nota de Crédito
 * - F10: Presupuesto
 * - ESC: Salir/Cancelar
 * - Ctrl+A: Cambiar precios
 * - +: Seleccionar cliente general
 * - Enter: Confirmar/Agregar artículo
 */

export {};
