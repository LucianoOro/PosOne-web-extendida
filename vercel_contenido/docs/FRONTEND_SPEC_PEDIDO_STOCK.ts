/**
 * ============================================================================
 * ESPECIFICACIÓN FRONTEND - MÓDULO PEDIDO DE STOCK (NUEVO PEDIDO)
 * Sistema POS One - Gestión de Pedidos de Reposición de Inventario
 * ============================================================================
 * 
 * Este documento describe la interfaz del módulo "Pedido Nuevo" para que el
 * desarrollador frontend pueda implementarla y conectarla con el backend.
 * 
 * PROPÓSITO: Crear pedidos de reposición de stock para enviar a proveedores
 * o casa central, basándose en stock mínimo, ventas recientes o selección manual.
 */

// ============================================================================
// SECCIÓN 1: TIPOS E INTERFACES
// ============================================================================

/**
 * Artículo disponible para agregar al pedido
 */
export interface ArticuloPedido {
  codigo: string;              // Ej: "C10001-34-BL", "010002", "P10100"
  nombre: string;              // Ej: "Camisa Hombre modelo 3350-Talle 34-Blanco"
  precioUnitario: number;      // Precio de costo o lista
  stockActual: number;         // Stock actual en sucursal (puede ser negativo)
  stockMinimo: number;         // Stock mínimo configurado
  stockPedido: number;         // Cantidad sugerida a pedir (calculado)
  rubro: string;               // Ej: "Indumentaria", "Televisores", "Bicicletas"
  multiplo: number;            // Múltiplo de compra (pack size), default 1
  inventario: 'Alto' | 'Bajo'; // Estado del inventario (colorizado)
  porcentajeCMV?: number;      // % Costo Mercadería Vendida
  imagenUrl?: string;          // URL de imagen del producto
}

/**
 * Item dentro del pedido
 */
export interface ItemPedido {
  codigo: string;
  articulo: string;
  cantidad: number;            // Cantidad a pedir
  precioUnitario: number;
  total: number;               // cantidad * precioUnitario
  stockActual: number;         // Snapshot al momento de agregar
  stockMinimo: number;
  stockPedido: number;         // Cantidad sugerida original
  rubro: string;
  multiplo: number;
  inventario: 'Alto' | 'Bajo';
  porcentajeCMV?: number;
}

/**
 * Estados posibles del pedido
 */
export type EstadoPedido = 
  | 'Pendiente de Envío'       // Recién creado, no enviado
  | 'Enviado'                  // Enviado a proveedor/central
  | 'Parcialmente Recibido'    // Parte del pedido llegó
  | 'Completado'               // Todo recibido
  | 'Cancelado';               // Pedido cancelado

/**
 * Pedido completo
 */
export interface Pedido {
  id: number;                  // Número de pedido auto-generado
  estado: EstadoPedido;
  items: ItemPedido[];
  totalItems: number;          // Suma de cantidades
  totalImporte: number;        // Suma de totales
  fechaCreacion: Date;
  fechaEnvio?: Date;
  observaciones?: string;
}

/**
 * Filtros para obtener artículos automáticamente
 */
export interface FiltrosPuntoReposicion {
  ventasUltimosDias: number;   // Default: 7
  debajoStockMinimo: boolean;  // Checkbox
}

// ============================================================================
// SECCIÓN 2: LAYOUT GENERAL DE LA PANTALLA
// ============================================================================

/**
 * ESTRUCTURA VISUAL COMPLETA:
 * 
 * ┌──────────────────────────────────────────────────────────────────────────────────┐
 * │ [■▪] Inicio   PEDIDO                              NUEVO PEDIDO - POS One   _ □ X │
 * ├──────────────────────────────────────────────────────────────────────────────────┤
 * │ ┌─────────┬─────────────┬──────────────┬──────────────┬─────────────────────┬───┐│
 * │ │  Menu   │Comprobante  │   Acciones   │   Obtener    │ Punto de Reposición │   ││
 * │ ├─────────┼─────────────┼──────────────┼──────────────┼─────────────────────┼───┤│
 * │ │ NUEVO   │  PEDIDO     │[Generar     ]│[Stock       ]│ Ventas Últ.Días:[7] │[X]││
 * │ │ PEDIDO  │    1        │ PEDIDO      ]│ COMPLETO    ]│ ☐ Debajo Stock Mín  │Sal││
 * │ │         │             │[Imprime     ]│[Stock       ]│[Obtener Artículos  ]│ir ││
 * │ │[Borrar ]│             │              │ MÍNIMO      ]│ Vendidos            │   ││
 * │ │Artículo│             │              │              │                     │   ││
 * │ └─────────┴─────────────┴──────────────┴──────────────┴─────────────────────┴───┘│
 * │     Menu        Grilla    Comprobante      Acciones       Obtener      Pto.Rep.  │
 * ├──────────────────────────────────────────────────────────────────────────────────┤
 * │ [Inicio  ][NUEVO PEDIDO  ✱ ×]                                                    │
 * ├─────┬────────────────────────────────────────────────────────────────────────────┤
 * │     │                                                                            │
 * │  S  │ Artículos: [________________________▼]        Estado del Pedido            │
 * │  t  │                                               ┌───────────────────────┐    │
 * │  o  │ Cantidad: [  1  ] [✓ Confirma Artículo]       │ Pendiente de Envío  ▼│    │
 * │  c  │                                               └───────────────────────┘    │
 * │  k  │                                                                            │
 * │     │                                                            ┌─────────────┐ │
 * │  M  │                                                            │             │ │
 * │  e  │                                                            │   [IMAGEN   │ │
 * │  n  │                                                            │     DEL     │ │
 * │  u  │                                                            │  PRODUCTO]  │ │
 * │     │                                                            │             │ │
 * │     │                                                            └─────────────┘ │
 * │     │ ┌────────────────────────────────────────────────────────┐ [Buscar][Vaciar]│
 * │     │ │Enter text to search...                              ▼│                  │
 * │     │ └────────────────────────────────────────────────────────┘                  │
 * │     │ "Arrastre una columna aquí, para agrupar por dicha columna."               │
 * │     ├─┬──────────────────────────────────────────────────────────────────────────┤
 * │     │D│ Código  │ Artículo           │Cant│Precio U│Total│St.Act│St.Min│Rubro│...│
 * │     │e├─────────┴────────────────────┴────┴────────┴─────┴──────┴──────┴─────┴───┤
 * │     │t│►C10001-34-BL│Camisa Hombre...│100 │  0,00  │0,00 │ -100 │  0   │Indum│...│
 * │     │a│ C10001-34-RO│Camisa Hombre...│ 21 │  0,00  │0,00 │  -21 │  0   │Indum│...│
 * │     │l│ C10001-34-AZ│Camisa Hombre...│ 20 │  0,00  │0,00 │  -20 │  0   │Indum│...│
 * │     │l│ 010002      │Televisor Phi...│  2 │  0,00  │0,00 │   -2 │  0   │Telev│...│
 * │     │e│ P10100      │Bicicleta mou...│  2 │  0,00  │0,00 │   -2 │  0   │Bicic│...│
 * │     │ │             │                │    │        │     │      │      │     │   │
 * │     │(├─────────────┴────────────────┴────┴────────┴─────┴──────┴──────┴─────┴───┤
 * │     │F│                                                                          │
 * │     │)│                                                                          │
 * │     ├─┤──────────────────────────────────────────────────────────────────────────│
 * │     │☑│                                                                          │
 * │     ├─┤                                                                          │
 * │     │O│                                                                          │
 * │     │B│                                                                          │
 * │     │S│                                                                          │
 * │     │.│                                                                          │
 * │     │(│                                                                          │
 * │     │F│                                                                          │
 * │     │)│                                                                          │
 * │     ├─┤                                                                          │
 * │     │☐│                                                                          │
 * │     └─┴──────────────────────────────────────────────────────────────────────────┤
 * │                              ══════════════════════════════                      │
 * ├──────────────────────────────────────────────────────────────────────────────────┤
 * │     5 Items                           │        145        │           $ 0,00     │
 * └──────────────────────────────────────────────────────────────────────────────────┘
 */

// ============================================================================
// SECCIÓN 3: COMPONENTES DE LA TOOLBAR
// ============================================================================

/**
 * TOOLBAR SUPERIOR - Dividida en 6 secciones
 * 
 * ┌─────────┬─────────────┬──────────────┬──────────────┬─────────────────────┬─────┐
 * │  Menu   │ Comprobante │   Acciones   │   Obtener    │ Punto de Reposición │     │
 * ├─────────┼─────────────┼──────────────┼──────────────┼─────────────────────┼─────┤
 * │ NUEVO   │  PEDIDO     │[Generar     ]│[📦 Stock    ]│ Ventas Últ.Días:[7] │ [X] │
 * │ PEDIDO  │    1        │   PEDIDO    ]│   COMPLETO  ]│ ☐ Debajo Stock Mín  │Salir│
 * │         │             │[🖨️ Imprime  ]│[📦 Stock    ]│[📋 Obtener Artículos│     │
 * │[Borrar ]│             │              │   MÍNIMO    ]│    Vendidos        ]│     │
 * │Artículo │             │              │              │                     │     │
 * └─────────┴─────────────┴──────────────┴──────────────┴─────────────────────┴─────┘
 *    Menu       Grilla     Comprobante     Acciones        Obtener     Pto.Rep.
 */

interface ToolbarPedidoProps {
  numeroPedido: number;
  onBorrarArticulo: () => void;
  onGenerarPedido: () => void;
  onImprimir: () => void;
  onObtenerStockCompleto: () => void;
  onObtenerStockMinimo: () => void;
  ventasUltimosDias: number;
  onVentasUltimosDiasChange: (dias: number) => void;
  debajoStockMinimo: boolean;
  onDebajoStockMinimoChange: (checked: boolean) => void;
  onObtenerArticulosVendidos: () => void;
  onSalir: () => void;
  hayItemSeleccionado: boolean;  // Para habilitar/deshabilitar "Borrar Artículo"
}

/**
 * Sección 1: Menu
 * - Título "NUEVO PEDIDO" (texto simple)
 * - Ubicación: Extremo izquierdo
 */

/**
 * Sección 2: Grilla
 * - Botón "Borrar Artículo" (icono papelera)
 * - Deshabilitado si no hay item seleccionado en la tabla
 * - Al hacer clic: elimina el item seleccionado
 */

/**
 * Sección 3: Comprobante
 * - Label "PEDIDO" arriba
 * - Número de pedido grande abajo (ej: "1")
 * - Solo lectura, auto-generado
 */

/**
 * Sección 4: Acciones
 * - Botón "Generar PEDIDO" (icono documento con check, prominente)
 *   -> Finaliza el pedido y lo marca como listo para envío
 * - Botón "Imprime" (icono impresora)
 *   -> Abre diálogo de impresión
 */

/**
 * Sección 5: Obtener
 * - Botón "Stock COMPLETO" (checkbox marcado)
 *   -> Carga TODOS los artículos del sistema en la tabla
 * - Botón "Stock MÍNIMO" (checkbox marcado)
 *   -> Carga solo artículos debajo del stock mínimo
 */

/**
 * Sección 6: Punto de Reposición
 * - Input numérico "Ventas de Últimos Días:" (default: 7)
 * - Checkbox "Debajo de Stock Mínimo"
 * - Botón "Obtener Artículos Vendidos" (icono caja con flecha)
 *   -> Calcula artículos a reponer basado en ventas recientes
 */

/**
 * Sección 7: Salir
 * - Botón "Salir" (rojo con X)
 * - Cierra la pestaña del pedido
 */

// ============================================================================
// SECCIÓN 4: ÁREA DE SELECCIÓN DE ARTÍCULOS
// ============================================================================

/**
 * FILA DE SELECCIÓN DE ARTÍCULOS
 * 
 * ┌────────────────────────────────────────────────────────────────────────────────┐
 * │                                                                                │
 * │ Artículos: [________________________▼]        Estado del Pedido                │
 * │                                               ┌───────────────────────┐        │
 * │ Cantidad: [  1  ] [✓ Confirma Artículo]       │ Pendiente de Envío  ▼│        │
 * │                                               └───────────────────────┘        │
 * │                                                                                │
 * └────────────────────────────────────────────────────────────────────────────────┘
 */

interface SeleccionArticuloProps {
  articuloSeleccionado: ArticuloPedido | null;
  onArticuloChange: (articulo: ArticuloPedido | null) => void;
  cantidad: number;
  onCantidadChange: (cantidad: number) => void;
  onConfirmarArticulo: () => void;
  estadoPedido: EstadoPedido;
  onEstadoChange: (estado: EstadoPedido) => void;
}

/**
 * Dropdown de Artículos (searchable)
 * - Permite buscar por código o nombre
 * - Al escribir, filtra y muestra popup con resultados
 * - Muestra: Código | Nombre | Precio Público | P.Mayorista | Stock Actual | Cod.Rapido
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ bici                                                        │ ARTICULOS    │
 * ├─────────┬────────────────────────────────┬─────────┬────────┬──────┬───────┤
 * │ Código  │ Nombre                       ▼ │Prec.Púb │P.Mayor │Stock │Cod.Rap│
 * ├─────────┼────────────────────────────────┼─────────┼────────┼──────┼───────┤
 * │ P10100  │ Bicicleta mountain bike Mod A202│ 574,00 │ 483,00 │0,000 │       │
 * └─────────┴────────────────────────────────┴─────────┴────────┴──────┴───────┘
 */

/**
 * Estado del Pedido (dropdown)
 * - Opciones: "Pendiente de Envío", "Enviado", "Parcialmente Recibido", "Completado", "Cancelado"
 * - Default: "Pendiente de Envío"
 */

// ============================================================================
// SECCIÓN 5: ZONA DE IMAGEN Y BÚSQUEDA
// ============================================================================

/**
 * ÁREA DERECHA - Imagen del producto seleccionado
 * 
 * ┌─────────────────┐
 * │                 │
 * │    [IMAGEN      │
 * │      DEL        │   <- Si hay item seleccionado, muestra imagen
 * │    PRODUCTO]    │   <- Si no hay item, muestra logo "company"
 * │                 │
 * └─────────────────┘
 * 
 * - Fondo blanco
 * - Borde gris
 * - Imagen centrada
 * - Tamaño aprox: 200x250px
 */

/**
 * BARRA DE BÚSQUEDA EN TABLA
 * 
 * ┌────────────────────────────────────────────────────┐
 * │Enter text to search...                          ▼│ [Buscar] [Vaciar]
 * └────────────────────────────────────────────────────┘
 * "Arrastre una columna aquí, para agrupar por dicha columna."
 * 
 * - Input de búsqueda con placeholder
 * - Botón "Buscar" - filtra la tabla
 * - Botón "Vaciar" - limpia filtro y muestra todos
 * - Texto instruccional para drag & drop de columnas (agrupamiento)
 */

// ============================================================================
// SECCIÓN 6: SIDEBAR VERTICAL IZQUIERDO
// ============================================================================

/**
 * SIDEBAR TABS VERTICALES (izquierda de la tabla)
 * 
 * ┌───┐
 * │ D │  <- "Detalle (F)" - Tab vertical
 * │ e │
 * │ t │
 * │ a │
 * │ l │
 * │ l │
 * │ e │
 * │   │
 * │(F)│
 * ├───┤
 * │ ☑ │  <- Checkbox (verde cuando activo)
 * ├───┤
 * │ O │  <- "OBS. (F)" - Tab vertical para observaciones
 * │ B │
 * │ S │
 * │ . │
 * │   │
 * │(F)│
 * ├───┤
 * │ ☐ │  <- Checkbox
 * └───┘
 * 
 * - "Detalle (F)": Muestra/oculta panel de detalle del item
 * - "OBS. (F)": Muestra/oculta panel de observaciones
 * - Checkboxes indican si el panel está activo
 */

interface SidebarTabsProps {
  detalleActivo: boolean;
  onDetalleToggle: () => void;
  observacionesActivo: boolean;
  onObservacionesToggle: () => void;
}

// ============================================================================
// SECCIÓN 7: TABLA DE ITEMS DEL PEDIDO
// ============================================================================

/**
 * TABLA DE ITEMS
 * 
 * ┌─────────────┬────────────────────────────────┬────────┬─────────┬───────┬────────┬────────┬────────────┬─────────┬─────────┬────────┐
 * │   Código    │           Artículo             │Cantidad│Precio U.│ Total │St.Actual│St.Mínimo│Stock Pedido│  Rubro  │ Múltiplo│Inventar│% CMV│
 * ├─────────────┼────────────────────────────────┼────────┼─────────┼───────┼────────┼────────┼────────────┼─────────┼─────────┼────────┤
 * │►C10001-34-BL│Camisa Hombre modelo 3350-Ta...│  100   │  0,00   │ 0,00  │  -100  │   0    │     0      │Indument.│    1    │  Bajo  │     │
 * │ C10001-34-RO│Camisa Hombre modelo 3350-Ta...│   21   │  0,00   │ 0,00  │   -21  │   0    │     0      │Indument.│    1    │  Bajo  │     │
 * │ C10001-34-AZ│Camisa Hombre modelo 3350-Ta...│   20   │  0,00   │ 0,00  │   -20  │   0    │     0      │Indument.│    1    │  Bajo  │     │
 * │ 010002      │Televisor Philips 21 Pantall...│    2   │  0,00   │ 0,00  │    -2  │   0    │     0      │Televisor│    1    │  Alto  │     │
 * │ P10100      │Bicicleta mountain bike Mod ...│    2   │  0,00   │ 0,00  │    -2  │   0    │     0      │Bicicleta│    1    │  Alto  │     │
 * └─────────────┴────────────────────────────────┴────────┴─────────┴───────┴────────┴────────┴────────────┴─────────┴─────────┴────────┘
 */

/**
 * COLUMNAS DE LA TABLA:
 * 
 * | Columna       | Tipo     | Descripción                                    | Formato/Color           |
 * |---------------|----------|------------------------------------------------|-------------------------|
 * | Código        | string   | Código del artículo                            | Texto normal            |
 * | Artículo      | string   | Nombre/descripción del artículo                | Texto normal            |
 * | Cantidad      | number   | Cantidad a pedir                               | Número entero           |
 * | Precio Unit.  | number   | Precio unitario de costo                       | Naranja si es 0,00      |
 * | Total         | number   | cantidad × precioUnitario                      | Naranja si es 0,00      |
 * | Stock Actual  | number   | Stock actual en sucursal                       | ROJO si es negativo     |
 * | Stock Mínimo  | number   | Stock mínimo configurado                       | Número                  |
 * | Stock Pedido  | number   | Cantidad sugerida a pedir                      | Número                  |
 * | Rubro         | string   | Categoría del artículo                         | Texto normal            |
 * | Múltiplo      | number   | Múltiplo de compra (pack)                      | Default: 1              |
 * | Inventario    | badge    | Estado del inventario                          | "Bajo"=ROJO, "Alto"=VERDE|
 * | % CMV         | number   | Porcentaje costo mercadería vendida            | Porcentaje (opcional)   |
 */

interface TablaItemsPedidoProps {
  items: ItemPedido[];
  itemSeleccionado: ItemPedido | null;
  onItemSelect: (item: ItemPedido) => void;
  onItemDoubleClick: (item: ItemPedido) => void;  // Para editar cantidad
  busqueda: string;
  onBusquedaChange: (busqueda: string) => void;
  onBuscar: () => void;
  onVaciar: () => void;
}

/**
 * Comportamiento de la tabla:
 * - Click en fila: Selecciona el item (indicador ► a la izquierda)
 * - Doble click: Permite editar la cantidad
 * - Drag & drop de columnas para agrupar
 * - Scroll horizontal para ver todas las columnas
 * - Ordenamiento por click en header
 */

// ============================================================================
// SECCIÓN 8: FOOTER / BARRA DE TOTALES
// ============================================================================

/**
 * BARRA INFERIOR DE TOTALES
 * 
 * ┌──────────────────────────────────────────────────────────────────────────────────┐
 * │     5 Items                           │        145        │           $ 0,00     │
 * └──────────────────────────────────────────────────────────────────────────────────┘
 * 
 * - Celda 1: Cantidad de items diferentes (ej: "5 Items")
 * - Celda 2: Total de unidades sumadas (ej: "145")
 * - Celda 3: Total importe (ej: "$ 0,00")
 */

interface FooterTotalesProps {
  cantidadItems: number;      // Cantidad de filas en la tabla
  totalUnidades: number;      // Suma de todas las cantidades
  totalImporte: number;       // Suma de todos los totales
}

// ============================================================================
// SECCIÓN 9: FLUJO DE TRABAJO COMPLETO
// ============================================================================

/**
 * FLUJO 1: CREAR PEDIDO MANUAL
 * ────────────────────────────
 * 1. Usuario accede a Stock > Pedido Nuevo
 * 2. Se abre pestaña "NUEVO PEDIDO" con tabla vacía
 * 3. Usuario busca artículo en dropdown "Artículos"
 * 4. Selecciona artículo del popup de resultados
 * 5. Ajusta cantidad si es necesario (default: 1)
 * 6. Click en "Confirma Artículo"
 * 7. Artículo se agrega a la tabla
 * 8. Repite pasos 3-7 para más artículos
 * 9. Click en "Generar PEDIDO" para finalizar
 * 10. Pedido queda listo para envío
 */

/**
 * FLUJO 2: OBTENER STOCK COMPLETO
 * ────────────────────────────────
 * 1. Click en botón "Stock COMPLETO"
 * 2. Sistema carga TODOS los artículos en la tabla
 * 3. Usuario revisa cantidades
 * 4. Usuario elimina artículos que no necesita (seleccionar + Borrar Artículo)
 * 5. Usuario ajusta cantidades según necesidad
 * 6. Click en "Generar PEDIDO"
 */

/**
 * FLUJO 3: OBTENER STOCK MÍNIMO
 * ─────────────────────────────
 * 1. Click en botón "Stock MÍNIMO"
 * 2. Sistema carga solo artículos con stock < stock_minimo
 * 3. Se pre-calcula cantidad sugerida para alcanzar stock mínimo
 * 4. Usuario revisa y ajusta
 * 5. Click en "Generar PEDIDO"
 */

/**
 * FLUJO 4: PUNTO DE REPOSICIÓN (VENTAS)
 * ──────────────────────────────────────
 * 1. Usuario configura "Ventas de Últimos Días" (ej: 7)
 * 2. Opcionalmente marca "Debajo de Stock Mínimo"
 * 3. Click en "Obtener Artículos Vendidos"
 * 4. Sistema calcula artículos vendidos en los últimos X días
 * 5. Sugiere cantidad a pedir basada en promedio de ventas
 * 6. Usuario revisa y ajusta
 * 7. Click en "Generar PEDIDO"
 */

// ============================================================================
// SECCIÓN 10: API ENDPOINTS SUGERIDOS
// ============================================================================

/**
 * GET /api/pedidos/nuevo
 * -> Crea un nuevo pedido vacío, retorna { id, estado: 'Pendiente de Envío' }
 * 
 * GET /api/articulos?busqueda={texto}
 * -> Busca artículos por código o nombre
 * -> Retorna: ArticuloPedido[]
 * 
 * POST /api/pedidos/{id}/items
 * -> Agrega item al pedido
 * -> Body: { codigo, cantidad }
 * -> Retorna: ItemPedido agregado
 * 
 * DELETE /api/pedidos/{id}/items/{codigo}
 * -> Elimina item del pedido
 * 
 * PUT /api/pedidos/{id}/items/{codigo}
 * -> Actualiza cantidad de item
 * -> Body: { cantidad }
 * 
 * GET /api/articulos/stock-completo
 * -> Retorna todos los artículos con su stock actual
 * 
 * GET /api/articulos/stock-minimo
 * -> Retorna artículos con stock < stock_minimo
 * 
 * GET /api/articulos/punto-reposicion?dias={n}&debajoMinimo={bool}
 * -> Calcula artículos a reponer basado en ventas
 * -> Retorna: ArticuloPedido[] con stockPedido calculado
 * 
 * POST /api/pedidos/{id}/generar
 * -> Finaliza el pedido, cambia estado a 'Enviado' o similar
 * -> Genera documento/comprobante
 * 
 * GET /api/pedidos/{id}/imprimir
 * -> Genera PDF o abre diálogo de impresión
 */

// ============================================================================
// SECCIÓN 11: ESTRUCTURA DE COMPONENTES REACT
// ============================================================================

/**
 * Jerarquía de componentes sugerida:
 * 
 * <PedidoStockPage>
 *   ├── <ToolbarPedido>
 *   │   ├── <SeccionMenu />           // NUEVO PEDIDO título
 *   │   ├── <SeccionGrilla />         // Borrar Artículo
 *   │   ├── <SeccionComprobante />    // PEDIDO + número
 *   │   ├── <SeccionAcciones />       // Generar PEDIDO, Imprime
 *   │   ├── <SeccionObtener />        // Stock COMPLETO, Stock MÍNIMO
 *   │   ├── <SeccionPuntoReposicion /> // Ventas, checkbox, botón
 *   │   └── <BotonSalir />
 *   │
 *   ├── <TabBar tabs={['Inicio', 'NUEVO PEDIDO']} />
 *   │
 *   ├── <AreaPrincipal>
 *   │   ├── <SidebarVertical>
 *   │   │   ├── <TabDetalle />
 *   │   │   └── <TabObservaciones />
 *   │   │
 *   │   ├── <ContenidoCentral>
 *   │   │   ├── <FilaSeleccionArticulo>
 *   │   │   │   ├── <ArticulosDropdown />
 *   │   │   │   ├── <CantidadInput />
 *   │   │   │   ├── <BotonConfirmar />
 *   │   │   │   └── <EstadoPedidoDropdown />
 *   │   │   │
 *   │   │   ├── <BarraBusquedaTabla />
 *   │   │   │
 *   │   │   └── <TablaItemsPedido />
 *   │   │
 *   │   └── <ZonaImagenProducto />
 *   │
 *   └── <FooterTotales />
 * </PedidoStockPage>
 */

// ============================================================================
// SECCIÓN 12: ESTILOS Y COLORES
// ============================================================================

export const COLORES_PEDIDO_STOCK = {
  // Backgrounds
  fondoPrincipal: '#f0f0f0',      // Gris claro general
  fondoTabla: '#ffffff',          // Blanco para tabla
  fondoToolbar: '#f5f5f5',        // Gris muy claro
  fondoFilaSeleccionada: '#fff3cd', // Amarillo suave para fila seleccionada
  
  // Textos
  textoNormal: '#333333',
  textoPreciosCero: '#ff8c00',    // Naranja para precios en 0,00
  textoStockNegativo: '#dc3545',  // Rojo para stock negativo
  
  // Badges de Inventario
  badgeBajo: '#dc3545',           // Rojo
  badgeAlto: '#28a745',           // Verde
  textoBadge: '#ffffff',
  
  // Botones
  botonPrimario: '#28a745',       // Verde (Generar PEDIDO)
  botonSecundario: '#6c757d',     // Gris (acciones secundarias)
  botonPeligro: '#dc3545',        // Rojo (Salir)
  botonOutline: '#333333',        // Borde gris (Stock COMPLETO, etc.)
  
  // Bordes
  bordeTabla: '#dee2e6',
  bordeSeparador: '#c0c0c0',
  
  // Sidebar
  sidebarBg: '#7a3c2a',           // Marrón rojizo (igual que sidebar principal)
  sidebarTexto: '#ffffff',
};

// ============================================================================
// SECCIÓN 13: ATAJOS DE TECLADO
// ============================================================================

/**
 * KEYBOARD SHORTCUTS:
 * 
 * F2     - Abrir búsqueda de artículos
 * F3     - Ver importes/totales
 * Enter  - Confirmar artículo (cuando hay uno seleccionado)
 * Delete - Borrar artículo seleccionado de la tabla
 * Escape - Cerrar dropdowns/popups abiertos
 * Ctrl+P - Imprimir pedido
 * Ctrl+S - Guardar/Generar pedido
 */

// ============================================================================
// SECCIÓN 14: ESTADOS DEL COMPONENTE
// ============================================================================

interface PedidoStockState {
  // Datos del pedido
  pedido: Pedido;
  
  // Selección de artículo
  articuloBusqueda: string;
  articuloSeleccionado: ArticuloPedido | null;
  articulosResultados: ArticuloPedido[];
  cantidad: number;
  
  // Tabla
  itemSeleccionado: ItemPedido | null;
  busquedaTabla: string;
  
  // Filtros punto de reposición
  ventasUltimosDias: number;
  debajoStockMinimo: boolean;
  
  // UI
  loading: boolean;
  popupArticulosAbierto: boolean;
  panelDetalleActivo: boolean;
  panelObservacionesActivo: boolean;
  
  // Imagen
  imagenProductoUrl: string | null;  // null = mostrar logo company
}

// ============================================================================
// SECCIÓN 15: SIDEBAR MENU (Stock)
// ============================================================================

/**
 * SIDEBAR IZQUIERDO - Sección Stock expandida
 * 
 * ┌─────────────────────┐
 * │ Stock            < │  <- Sección expandida
 * ├─────────────────────┤
 * │ ☑ Pedido Nuevo     │  <- Activo (checkbox verde)
 * │   Mod. Pedido      │
 * │   Informe Pedidos  │
 * │   Salida Stock     │
 * │   Ingreso Stock    │
 * │   Inventario       │
 * └─────────────────────┘
 * 
 * Items del menú Stock:
 * - Pedido Nuevo      -> Abre módulo actual
 * - Mod. Pedido       -> Modificar pedido existente
 * - Informe Pedidos   -> Listado/reporte de pedidos
 * - Salida Stock      -> Registrar salidas de stock
 * - Ingreso Stock     -> Registrar ingresos de stock
 * - Inventario        -> Control de inventario
 */

// ============================================================================
// FIN DE LA ESPECIFICACIÓN
// ============================================================================

/**
 * NOTAS IMPORTANTES PARA EL DESARROLLADOR:
 * 
 * 1. La interfaz es IDÉNTICA al estilo desktop tradicional (Windows Forms)
 * 2. No usar bordes redondeados - usar bordes cuadrados (radius: 0)
 * 3. Los botones tienen estilo "elevado" con bordes 3D
 * 4. La tabla debe soportar scroll horizontal
 * 5. Los dropdowns son searchable (como un combobox con filtro)
 * 6. El sidebar vertical izquierdo con tabs "Detalle" y "OBS" es único de esta pantalla
 * 7. La imagen del producto cambia según el item seleccionado
 * 8. Los valores en 0,00 se muestran en naranja
 * 9. Los stocks negativos se muestran en rojo
 * 10. Los badges "Bajo"/"Alto" usan colores rojo/verde
 */
