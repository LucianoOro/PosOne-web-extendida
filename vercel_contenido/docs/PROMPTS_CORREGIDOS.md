# Prompts Corregidos para Frontend - PosONE

## Prompt: Pantalla de Apertura de Caja

Crear la pantalla de Apertura de Caja para el sistema PosONE POS.
Debe verse idéntica al módulo original del sistema.

### ESTRUCTURA GENERAL

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [Inicio] [Caja]  ← Tabs superiores del sistema                                 │
├────────────────┬──────────────────────────┬─────────────────────────┬───────────┤
│ CAJERO ACTUAL  │        DATOS             │        SALDOS           │  SALIR    │
├────────────────┼──────────────────────────┼─────────────────────────┼───────────┤
│ Cajero: [____] │ [Imprimir] [Modifica]    │ Inicia Efectivo: 0,00   │   [X]     │
│ Apert.: / /    │   Caja     Lote/Nro.     │ Efectivo Real:   0,00   │  Salir    │
│ Cierre: [____] │           Tarjeta        │ Cupones Real:    0,00   │  (rojo)   │
│                │ [Cajeros]                │                         │           │
│                │  Activos                 │ Cta.Corriente:   0,00   │           │
│                │                          │ Otros Ingresos:  0,00   │           │
│                │                          │ Otros Egresos:   0,00   │           │
│                │                          │                         │           │
│                │                          │ Presupuestos:    0,00   │           │
│                │                          │ Recibo Efectivo: 0,00   │           │
│                │                          │ Recib. Cupones:  0,00   │           │
└────────────────┴──────────────────────────┴─────────────────────────┴───────────┘
```

### TOOLBAR (Barra superior del módulo)

La toolbar se divide en 4 secciones con separadores visuales:

**1. Sección "Cajero Actual" (izquierda):**
- Label "Cajero:" con dropdown o texto "No Definido"
- Label "Apert.:" con fecha "/ /" (vacía si no hay apertura)
- Label "Cierre:" con campo de fecha

**2. Sección "Datos" (centro-izquierda):**
- Botón "Imprimir Caja" con icono de impresora
- Botón "Modifica Lote / Nro. Tarjeta" con icono de tarjeta
- Botón "Cajeros Activos" con icono de personas

**3. Sección "Saldos" (centro-derecha):**
Dos columnas de campos de solo lectura con valores numéricos:
```
Columna 1:              Columna 2:
Inicia Efectivo: 0,00   Cta. Corriente:   0,00
Efectivo Real:   0,00   Otros Ingresos:   0,00
Cupones Real:    0,00   Otros Egresos:    0,00

Columna 3 (derecha):
Presupuestos:      0,00
Recibo Efectivo:   0,00
Recib. Cupones:    0,00
```

**4. Sección "Salir" (derecha):**
- Botón rojo con icono X y texto "Salir"

### TABS DE DOCUMENTO

Debajo de la toolbar:
```
[Inicio] [Apertura de Caja ✕ ×]
```
- Tab "Inicio" siempre presente
- Tab "Apertura de Caja" con indicador de pin (✕) y botón cerrar (×)

### CONTENIDO PRINCIPAL (SI CAJA ESTÁ CERRADA)

```
┌─────────────────────────────────────────────────────────────────┐
│         Estado Actual de Caja: CERRADA (texto gris derecha)    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│          Apertura Único Cajero en Sucursal                      │
│          (título centrado, texto naranja/marrón)                │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Saldo Inicial $                                         │   │
│  │ ┌─────────────────────────────────────────────────────┐ │   │
│  │ │                                              0,00   │ │   │
│  │ └─────────────────────────────────────────────────────┘ │   │
│  │                                                         │   │
│  │ Diferencia $                                            │   │
│  │ ┌─────────────────────────────────────────────────────┐ │   │
│  │ │                                              0,00   │ │   │
│  │ └─────────────────────────────────────────────────────┘ │   │
│  │                        (valor en naranja si != 0)       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      ZONA GRIS INFERIOR                         │
│                                                                 │
│                         [✓ verde]                               │
│                        Abrir Caja                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### ESTILOS ESPECÍFICOS

- Fondo principal: gris claro (#f0f0f0)
- Toolbar: fondo gris más claro con bordes
- Texto "Estado Actual de Caja: CERRADA": gris, alineado derecha
- Título "Apertura Único Cajero...": color marrón/naranja (#8B4513 o similar)
- Campos de input: borde gris, fondo blanco, texto alineado derecha
- Diferencia con valor != 0: texto naranja
- Zona inferior: fondo gris más oscuro
- Botón "Abrir Caja": icono check verde circular, texto debajo

### COMPORTAMIENTO

1. Al cargar, verificar si hay caja abierta para el usuario
2. Si está cerrada: mostrar formulario de apertura
3. Campo "Saldo Inicial $": input numérico, alineado derecha
4. Campo "Diferencia $": calculado o editable, muestra en naranja si hay diferencia
5. Click en "Abrir Caja": 
   - Validar datos
   - Llamar API: POST /api/caja/abrir
   - Payload: { saldo_inicial: number, cajero_id?: number }
   - Redirigir a estado "Caja Abierta" o mostrar confirmación

---

## Prompt: Pantalla de Facturación (Emisión Comprobantes)

Crear la pantalla de Emisión de Comprobantes para el sistema PosONE POS.
Debe verse idéntica al módulo original del sistema.

### ESTRUCTURA GENERAL

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ [Inicio] [EMISION]  ← Tabs superiores (EMISION en naranja cuando activo)                │
├───────┬─────────┬────────────────┬───────────┬───────────────┬──────────┬────────────────┤
│ B     │ FACTURA │    GENERA      │ ACCIONES  │   UTILIZAR    │ MENSAJES │   CAMBIOS      │
│ 0009  │  (F8)   │                │           │               │          │                │
│       │         │                │           │               │          │                │
│Comprob│ Numero  │                │           │               │          │                │
├───────┴─────────┴────────────────┴───────────┴───────────────┴──────────┴────────────────┤
```

### TOOLBAR DETALLADA

**Sección 1 - Comprobante (izquierda):**
```
┌─────────────────┐
│       B         │  ← Letra del comprobante (grande, negrita)
│      0009       │  ← Punto de venta (4 dígitos)
├─────────────────┤
│ Comprob. Numero │  ← Labels pequeños
└─────────────────┘
        │
        5         ← Número de comprobante actual
```

**Sección 2 - FACTURA (F8):**
```
┌─────────────────┐
│    [icono]      │
│    FACTURA      │
│      (F8)       │
└─────────────────┘
```

**Sección 3 - GENERA:**
Botones con checkboxes:
- [ ] Nota Credito (F9)
- [ ] Cotizacion
- [ ] Presupuesto(F10)
- [x] Factura Manual ← checked = activo
- [ ] Nueva Factura
- [ ] Borra Artículo

**Sección 4 - ACCIONES:**
Checkboxes:
- [x] Consumidor Final ← checked por defecto
- [ ] Código de Barra
- [ ] Lista P. Mayorista

**Sección 5 - UTILIZAR:**
Labels informativos:
```
C.Final:$ 5000,00
P.Mayor:$ 50000,00
<Ctrl><A>: Cambia Precios
<+>: Cliente General
```

**Sección 6 - MENSAJES:**
Campo de texto: `Cons. Continua [____]`

**Sección 7 - CAMBIOS:**
- Botón: "Convierte en Fac. 'A'"
- Botón: "Consulta Cotización" con icono lupa

**Sección 8 - Salir (derecha):**
```
┌──────────┬──────────┐
│  [Act.   │   [X]    │
│   Data]  │  Salir   │
│          │  (ESC)   │
└──────────┴──────────┘
```

### TABS DE DOCUMENTO
```
[Inicio] [Emision Comprobantes 1 ✕ ×]
```

### ÁREA DE FORMULARIO (debajo de tabs)

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                                           Vendedor:                            │
│  Cliente: [CONSUMIDOR FINAL     ▼]       [_______________▼]                   │
│                                                                                │
│  Artículo: [_________________________________▼]                               │
│                          [Código de Barra]                                    │
│                                                                                │
│  Cantidad: [ 1    ] [●] [_________________] [▓▓▓]                             │
│                     ↑            ↑           ↑                                │
│                 confirmar    campo texto   código barra                       │
└────────────────────────────────────────────────────────────────────────────────┘
```

**Dropdown Cliente:**
- Valor default: "CONSUMIDOR FINAL"
- Al expandir: lista de clientes con ID y Nombre
- Botón "Buscar" y campo de búsqueda
- Botón "Vaciar" para limpiar selección

**Dropdown Vendedor:**
- Al expandir muestra tabla:
```
┌──────┬────────────────┐
│  ID  │  Nombre Login  │
├──────┼────────────────┤
│ 1001 │ Matias         │
│ 1002 │ Patricia       │
│ 1003 │ Agustina Ponce │
│ 1004 │ Ricardo Marino │
│ 1005 │ Claudia Alvez  │
│ 1006 │ Carlos Silva   │ ← seleccionado (highlight rosa)
│ 1007 │ Daniel Rivero  │
│ 1008 │ Pablo          │
│ ...  │ ...            │
└──────┴────────────────┘
        [Vaciar]
```

**Dropdown/Autocomplete Artículo:**
- Al escribir "bici" muestra popup con resultados:
```
┌─────────────────────────────────────────────────────────────────────┐
│ bici                                              [ARTICULOS]       │
├────────┬──────────────────────────────┬──────────┬─────────┬────────┤
│ Codigo │ Nombre                       │Prec.Públ.│P.Mayor. │Stock   │
├────────┼──────────────────────────────┼──────────┼─────────┼────────┤
│ P10100 │ Bicicleta mountain bike...   │  574,00  │ 483,00  │ 0,000  │
└────────┴──────────────────────────────┴──────────┴─────────┴────────┘
```

**Campo Cantidad:**
- Input numérico, valor default "1"
- Botón circular verde (confirmar/agregar)
- Campo de texto adicional (descripción opcional)
- Botón código de barras (icono barras)

### DISPLAY LED DIGITAL (derecha)

```
┌─────────────────────────────────────┐
│  ┌─────────────────────────────┐   │
│  │                             │   │  ← Fondo negro/muy oscuro
│  │    $ 1.148,00               │   │  ← Texto LED rojo digital
│  │                             │   │
│  └─────────────────────────────┘   │
│                               [🚲]  │  ← Imagen del producto (si hay)
└─────────────────────────────────────┘
```

Estados del display:
- Sin items: muestra "F. Manual" en texto LED
- Con items: muestra total "$ X.XXX,XX"
- Fuente: estilo LED digital/segmentado (usar CSS o fuente especial)

### TABS DE SECCIONES (parte inferior)

```
┌────────────┬────────────┬────────────┬────────────┬────────────┐
│ Items (F2) │ Pagos (F5) │Descuen.(F6)│Promoc.(F7) │Importes(F3)│
└────────────┴────────────┴────────────┴────────────┴────────────┘
```

### TABLA DE ITEMS

```
┌───┬────────┬─────────────────────────────────┬────────┬───┬───────────┬─────────┬──────┬──────────┬─────────┬────────────┐
│   │ Codigo │ Artículo                        │Cantidad│ ✓ │Prec.Unit. │Imp.Int. │ %Dto │ Descuento│% Alícuota│   Total    │
├───┼────────┼─────────────────────────────────┼────────┼───┼───────────┼─────────┼──────┼──────────┼─────────┼────────────┤
│ ► │ P10100 │ Bicicleta mountain bike Mod A202│  2,00  │   │  $ 574,00 │  $ 0,00 │   0  │   $ 0,00 │   21,00 │ $ 1.148,00 │
└───┴────────┴─────────────────────────────────┴────────┴───┴───────────┴─────────┴──────┴──────────┴─────────┴────────────┘
```

Columnas:
- Selector/indicador de fila (►)
- Código del artículo
- Nombre/descripción del artículo
- Cantidad (decimal con 2 decimales, fondo verde si editable)
- Checkbox de selección
- Precio Unitario
- Imp. Int. (Impuestos Internos)
- %Dto (Porcentaje descuento)
- Descuento (monto)
- % Alícuota (IVA)
- Total (precio × cantidad - descuento)

Fila seleccionada: fondo amarillo/dorado

### BARRA DE ESTADO (inferior)

```
┌─────────────┬─────────────────────────────────────────────────────────┬────────────┐
│   1 Items   │                                                   2,00  │  $ 1.148,00│
└─────────────┴─────────────────────────────────────────────────────────┴────────────┘
```

- Izquierda: cantidad de items
- Centro: cantidad total de unidades
- Derecha: total general en pesos

---

## Prompt: Modal "Pto.Venta y Nro.Comprobante"

Modal para ingresar manualmente el punto de venta y número de comprobante.

### ESTRUCTURA

```
┌─────────────────────────────────────────────────────────────┐
│ Pto.Venta y Nro.Comprobante                            [X] │
├─────────────────────────────────────────────────────────────┤
│                    FACTURA MANUAL                           │
│                  (fondo naranja, texto blanco)              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   Punto de Venta :     ┌────────────────────┐              │
│                        │       0009         │              │
│                        └────────────────────┘              │
│                        (fondo azul, texto blanco, bold)    │
│                                                             │
│   Numero de Comprobante : ┌────────────────────┐           │
│                           │         5          │           │
│                           └────────────────────┘           │
│                           (fondo blanco, texto negro)      │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│    ┌──────────────────┐      ┌──────────────────┐          │
│    │        ✗         │      │        ✓         │          │
│    │     (rojo)       │      │     (verde)      │          │
│    └──────────────────┘      └──────────────────┘          │
│       Cancelar                    Aceptar                   │
└─────────────────────────────────────────────────────────────┘
```

### ESTILOS
- Header: fondo gris con borde inferior marrón
- Título sección: "FACTURA MANUAL" fondo naranja (#f97316), texto blanco
- Campo Pto Venta: fondo azul (#3b82f6), texto blanco, readonly
- Campo Nro Comprobante: fondo blanco, editable
- Botones: iconos grandes en círculos (rojo cancelar, verde aceptar)

---

## Prompt: Modal "Forma de Pago"

Modal de confirmación del método de pago.

### ESTRUCTURA

```
┌─────────────────────────────────────────────────────────────┐
│ Forma de Pago                                          [X] │
├─────────────────────────────────────────────────────────────┤
│                     FORMA DE PAGO                           │
│                  (fondo naranja, texto blanco)              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                                                    [?]      │
│   Confirma FACTURA  en EFECTIVO                   (icon)   │
│                                                             │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│    ┌──────────────────┐      ┌──────────────────┐          │
│    │        NO        │      │        SI        │          │
│    └──────────────────┘      └──────────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

### ESTILOS
- Icono de pregunta: signo "?" dorado/naranja 3D
- Botones: estilo elevado/3D, gris claro

---

## Prompt: Modal "Descuento, Vuelto"

Modal para calcular descuento y vuelto en pago efectivo.

### ESTRUCTURA

```
┌─────────────────────────────────────────────────────────────┐
│ Descuento, Vuelto                                      [X] │
├─────────────────────────────────────────────────────────────┤
│                       EFECTIVO                              │
│                  (fondo naranja, texto blanco)              │
├─────────────────────────────────────────────────────────────┤
│                                                     [💵]    │
│   Importe a Pagar:      $      1148,00                     │
│                                                             │
│   Descuento Pie Factura: $ ┌──────────┐                    │
│                            │    0     │                    │
│                            └──────────┘                    │
│                                                             │
│   Nuevo Importe a Pagar:$      1148,00                     │
│                                                             │
│   PAGA CON:              ┌──────────────┐                  │
│                          │    $ 0,00    │ ← texto naranja  │
│                          └──────────────┘                  │
│                                                             │
│   VUELTO  :  $          (calculado automáticamente)        │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│    ┌──────────────────┐      ┌──────────────────┐          │
│    │        ✗         │      │        ✓         │          │
│    └──────────────────┘      └──────────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

### LÓGICA
- Importe a Pagar: valor de la factura (readonly)
- Descuento Pie Factura: input editable, aplica descuento adicional
- Nuevo Importe = Importe - Descuento
- PAGA CON: input editable, monto que entrega el cliente
- VUELTO = PAGA CON - Nuevo Importe (solo si PAGA CON >= Nuevo Importe)

### ESTILOS
- Icono de billetes: imagen de dinero/billetes
- Campo "PAGA CON": texto naranja cuando está vacío o es 0
- Labels en negrita para campos importantes

---

## Tipos de Datos para Backend

```typescript
// === CAJA ===

interface Caja {
  id: number;
  cajero_id: number;
  cajero_nombre: string;
  fecha_apertura: string; // ISO datetime
  fecha_cierre: string | null;
  saldo_inicial: number;
  saldo_final: number | null;
  diferencia: number;
  estado: 'ABIERTA' | 'CERRADA';
  
  // Saldos calculados
  inicia_efectivo: number;
  efectivo_real: number;
  cupones_real: number;
  cta_corriente: number;
  otros_ingresos: number;
  otros_egresos: number;
  presupuestos: number;
  recibo_efectivo: number;
  recibo_cupones: number;
}

interface AperturaCajaRequest {
  saldo_inicial: number;
  cajero_id?: number;
}

interface CierreCajaRequest {
  caja_id: number;
  diferencia: number;
}

// === FACTURACIÓN ===

interface Comprobante {
  id: number;
  tipo: 'A' | 'B' | 'C' | 'X'; // Tipo de factura
  letra: string;
  punto_venta: string; // "0009"
  numero: number;
  fecha: string;
  cliente_id: number;
  cliente_nombre: string;
  vendedor_id: number;
  vendedor_nombre: string;
  items: ItemComprobante[];
  subtotal: number;
  descuento_total: number;
  iva_total: number;
  total: number;
  estado: 'BORRADOR' | 'EMITIDO' | 'ANULADO';
  forma_pago: 'EFECTIVO' | 'TARJETA' | 'CUENTA_CORRIENTE' | 'MIXTO';
  es_consumidor_final: boolean;
  es_factura_manual: boolean;
}

interface ItemComprobante {
  id: number;
  articulo_id: number;
  codigo: string;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  impuestos_internos: number;
  porcentaje_descuento: number;
  descuento: number;
  alicuota_iva: number; // 21, 10.5, 0, etc.
  total: number;
}

interface Cliente {
  id: number;
  codigo: string;
  razon_social: string;
  cuit: string | null;
  condicion_iva: 'CONSUMIDOR_FINAL' | 'RESPONSABLE_INSCRIPTO' | 'MONOTRIBUTO' | 'EXENTO';
  direccion: string;
  telefono: string;
  email: string;
}

interface Vendedor {
  id: number;
  codigo: string;
  nombre: string;
  login: string;
  activo: boolean;
}

interface Articulo {
  id: number;
  codigo: string;
  nombre: string;
  rubro: string;
  precio_publico: number;
  precio_mayorista: number;
  stock_actual: number;
  stock_minimo: number;
  alicuota_iva: number;
  codigo_barras: string | null;
}

// === API ENDPOINTS ===

// Caja
// GET  /api/caja/estado -> { caja: Caja | null, abierta: boolean }
// POST /api/caja/abrir  -> { caja: Caja }
// POST /api/caja/cerrar -> { caja: Caja }

// Facturación
// GET  /api/comprobantes/nuevo         -> { punto_venta, numero_siguiente, letra }
// POST /api/comprobantes               -> { comprobante: Comprobante }
// GET  /api/comprobantes/:id           -> { comprobante: Comprobante }

// Clientes
// GET  /api/clientes                   -> { clientes: Cliente[] }
// GET  /api/clientes/buscar?q=         -> { clientes: Cliente[] }

// Vendedores
// GET  /api/vendedores                 -> { vendedores: Vendedor[] }

// Artículos
// GET  /api/articulos                  -> { articulos: Articulo[] }
// GET  /api/articulos/buscar?q=        -> { articulos: Articulo[] }
```

---

## Atajos de Teclado

| Tecla | Acción |
|-------|--------|
| F2 | Ir a tab Items |
| F3 | Ir a tab Importes |
| F5 | Ir a tab Pagos |
| F6 | Ir a tab Descuentos |
| F7 | Ir a tab Promociones |
| F8 | Generar Factura |
| F9 | Nota de Crédito |
| F10 | Presupuesto |
| ESC | Salir / Cancelar |
| Ctrl+A | Cambiar precios (público/mayorista) |
| + | Seleccionar Cliente General |
| Enter | Confirmar / Agregar item |

---

## Notas para el Desarrollador Frontend

1. **Estado global**: Usar Context o Zustand para manejar:
   - Estado de caja (abierta/cerrada)
   - Comprobante en edición
   - Items del comprobante
   - Cliente y vendedor seleccionados

2. **Validaciones**:
   - No permitir facturar si la caja está cerrada
   - Validar stock antes de agregar items
   - Calcular totales en tiempo real

3. **Estilos**:
   - Usar bordes 3D estilo Windows clásico
   - Colores: marrón (#7a3c2a), naranja (#f97316), gris (#d4d4d4)
   - Fuentes: sans-serif, tamaño pequeño (12-14px)
   - Sin gradientes, sin sombras suaves
   - Botones con efecto raised/3D

4. **Componentes reutilizables**:
   - DesktopButton (botón estilo Windows)
   - DesktopInput (input con borde 3D)
   - DesktopDropdown (combo box clásico)
   - DesktopModal (ventana modal con título)
   - DesktopTable (tabla con bordes)
   - LEDDisplay (display digital)
