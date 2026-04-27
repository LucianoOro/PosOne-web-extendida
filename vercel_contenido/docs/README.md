# POS One - Documentacion Frontend

## Archivos Incluidos

Esta carpeta contiene toda la documentacion tecnica para que el desarrollador frontend pueda implementar los modulos del sistema POS One.

### Especificaciones de Modulos

| Archivo | Descripcion |
|---------|-------------|
| `FRONTEND_SPEC_FACTURACION_CAJA.ts` | Modulo de Apertura de Caja y Facturacion (Emision de Comprobantes) |
| `FRONTEND_SPEC_COTIZACION.ts` | Modulo de Cotizacion/Presupuesto |
| `FRONTEND_SPEC_PEDIDO_STOCK.ts` | Modulo de Pedido de Stock (Nuevo Pedido) |
| `PROMPTS_CORREGIDOS.md` | Prompts detallados para cada pantalla con diagramas ASCII |

---

## Estructura de Modulos

### 1. APERTURA DE CAJA
- **Acceso**: Menu Principal > Movimientos > Caja
- **Funcion**: Abrir/cerrar caja del cajero
- **Archivo**: `FRONTEND_SPEC_FACTURACION_CAJA.ts` (seccion inicial)

### 2. FACTURACION (Emision de Comprobantes)
- **Acceso**: Menu Principal > Movimientos > Facturacion
- **Funcion**: Crear facturas A/B/C, notas de credito
- **Archivo**: `FRONTEND_SPEC_FACTURACION_CAJA.ts` (seccion principal)
- **Modales**:
  - Pto.Venta y Nro.Comprobante (factura manual)
  - Forma de Pago (confirmacion)
  - Descuento, Vuelto (calculo de cambio)

### 3. COTIZACION
- **Acceso**: Menu Principal > Movimientos > Cotizacion
- **Funcion**: Crear cotizaciones/presupuestos (sin flujo de pago)
- **Archivo**: `FRONTEND_SPEC_COTIZACION.ts`
- **Nota**: Muy similar a Facturacion pero simplificado

### 4. PEDIDO DE STOCK
- **Acceso**: Menu Principal > Stock > Pedido Nuevo
- **Funcion**: Crear pedidos de reposicion de inventario
- **Archivo**: `FRONTEND_SPEC_PEDIDO_STOCK.ts`

---

## Componentes Reutilizables

Estos componentes se usan en multiples modulos:

| Componente | Usado en | Descripcion |
|------------|----------|-------------|
| `ClienteDropdown` | Facturacion, Cotizacion | Selector de cliente con busqueda |
| `VendedorDropdown` | Facturacion, Cotizacion | Selector de vendedor con tabla |
| `ArticuloSearchPopup` | Facturacion, Cotizacion, Pedido | Busqueda de articulos |
| `LEDDisplay` | Facturacion, Cotizacion | Display digital con total |
| `TablaItems` | Todos | Tabla de items con columnas configurables |
| `StatusBar` | Todos | Barra inferior con totales |

---

## Paleta de Colores

```css
/* Colores principales del sistema */
--sidebar-bg: #7a3c2a;           /* Marron rojizo - sidebar */
--sidebar-hover: #8b4532;        /* Hover en sidebar */
--sidebar-active: #6b3424;       /* Item activo en sidebar */

--toolbar-bg: #f5f5f5;           /* Gris claro - toolbar */
--toolbar-border: #d0d0d0;       /* Borde de toolbar */

--header-orange: #f97316;        /* Naranja - headers de modales */
--text-orange: #ea580c;          /* Naranja - texto valores */
--accent-green: #22c55e;         /* Verde - botones confirmar */
--accent-red: #dc2626;           /* Rojo - botones cancelar/salir */
--accent-blue: #3b82f6;          /* Azul - campos especiales */

--led-bg: #1a1a1a;               /* Negro - fondo display LED */
--led-text: #dc2626;             /* Rojo - texto LED */

--table-header: #e5e5e5;         /* Gris - header tabla */
--table-row-selected: #fef3c7;   /* Amarillo claro - fila seleccionada */
--table-row-hover: #f5f5f5;      /* Gris - hover en fila */

--stock-bajo: #dc2626;           /* Rojo - inventario bajo */
--stock-alto: #22c55e;           /* Verde - inventario alto */
--valor-cero: #f97316;           /* Naranja - valores en cero */
--valor-negativo: #dc2626;       /* Rojo - valores negativos */
```

---

## Atajos de Teclado

### Facturacion
| Tecla | Accion |
|-------|--------|
| F2 | Tab Items |
| F3 | Tab Importes |
| F5 | Tab Pagos |
| F6 | Tab Descuentos |
| F7 | Tab Promociones |
| F8 | Generar Factura |
| F9 | Nota de Credito |
| F10 | Presupuesto |
| ESC | Salir |
| Ctrl+A | Cambiar precios |
| + | Cliente general |

### Cotizacion
| Tecla | Accion |
|-------|--------|
| F2 | Tab Items |
| F3 | Tab Importes |
| F8 | Generar Cotizacion |
| F10 | Generar Presupuesto |
| ESC | Salir |

### Pedido Stock
| Tecla | Accion |
|-------|--------|
| F | Tab Detalle |
| ESC | Salir |

---

## API Endpoints Sugeridos

### Caja
```
GET    /api/caja/estado          - Estado actual de la caja
POST   /api/caja/abrir           - Abrir caja
POST   /api/caja/cerrar          - Cerrar caja
GET    /api/caja/saldos          - Obtener saldos actuales
```

### Facturacion
```
GET    /api/clientes             - Lista de clientes
GET    /api/vendedores           - Lista de vendedores
GET    /api/articulos            - Lista de articulos
GET    /api/articulos/buscar     - Buscar articulos
POST   /api/comprobantes         - Crear comprobante
GET    /api/comprobantes/:id     - Obtener comprobante
DELETE /api/comprobantes/:id     - Anular comprobante
GET    /api/puntos-venta         - Puntos de venta disponibles
```

### Cotizacion
```
GET    /api/cotizaciones         - Lista de cotizaciones
POST   /api/cotizaciones         - Crear cotizacion
GET    /api/cotizaciones/:id     - Obtener cotizacion
PUT    /api/cotizaciones/:id     - Actualizar cotizacion
POST   /api/cotizaciones/:id/facturar - Convertir a factura
```

### Pedido Stock
```
GET    /api/pedidos              - Lista de pedidos
POST   /api/pedidos              - Crear pedido
GET    /api/pedidos/:id          - Obtener pedido
PUT    /api/pedidos/:id          - Actualizar pedido
PUT    /api/pedidos/:id/estado   - Cambiar estado
GET    /api/stock/completo       - Stock completo
GET    /api/stock/minimo         - Stock bajo minimo
GET    /api/stock/ventas-recientes - Articulos vendidos recientemente
```

---

## Notas de Implementacion

1. **Estilo Visual**: El sistema debe verse como una aplicacion de escritorio tradicional (Windows Forms / Java Swing). Sin gradientes modernos, con bordes definidos y colores neutros.

2. **Formato Numerico**: Usar formato argentino (coma decimal, punto separador de miles). Ej: "1.148,00"

3. **Validaciones**: Todas las validaciones deben hacerse tanto en frontend como en backend.

4. **Estados**: Los modales deben poder cerrarse con ESC y hacer click fuera de ellos.

5. **Tablas**: Implementar scroll horizontal si hay muchas columnas. Las filas deben ser seleccionables con click.

6. **Dropdowns**: Todos los dropdowns con busqueda deben filtrar mientras se escribe.

---

## Contacto

Para dudas sobre la implementacion, revisar primero los archivos de especificacion detallados (.ts) que contienen diagramas ASCII y comentarios explicativos para cada componente.
