# PosONE Web — Frontend

Interfaz web del sistema POS (Point of Sale) con React, TypeScript y TailwindCSS. Se conecta al backend via API REST y se actualiza automáticamente con polling.

## Stack

- **React 19** + **TypeScript** + **Vite**
- **TailwindCSS** para estilos
- **Radix UI** + **shadcn/ui** para componentes
- **React Router** para navegación
- **Custom hooks**: `useApi`, `usePolling`, `useMobile`

## Pantallas

| Página | Función | Auto-refresh |
|--------|---------|-------------|
| Inicio | Dashboard con estado de caja, últimas facturas, resumen | 5s |
| Caja | Abrir/cerrar caja, ver detalles | 5s |
| Facturación | Crear factura B/A/C, seleccionar cliente, items y pago | — |
| Cotización | Cotizaciones pendientes, convertir a factura | 8s |
| Artículos | Lista de artículos, buscar, bloquear/desbloquear | 10s |
| Clientes | Buscar y listar clientes | — |
| Consultas | Facturas, cotizaciones, comprobantes por tipo | 10s |
| Pedidos Stock | Crear pedidos de reposición | — |

## Auto-Polling

Las 5 páginas clave se actualizan automáticamente:

```
InicioPage      → 5s
CajaPage        → 5s
CotizacionesPage → 8s
ConsultasPage   → 10s
ArticulosPage   → 10s
```

Cada página muestra un indicador verde "Auto" con el intervalo. Los cambios hechos desde WhatsApp se reflejan sin necesidad de refresh manual.

## Inicio Rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Levantar en desarrollo (proxy a localhost:8000)
npm run dev

# 3. Abrir http://localhost:5173
```

## Configuración

El proxy a la API está en `vite.config.ts`:

```ts
server: {
  proxy: {
    '/api': 'http://localhost:8000',
    '/health': 'http://localhost:8000',
    '/articulos': 'http://localhost:8000',
    '/clientes': 'http://localhost:8000',
    '/cajas': 'http://localhost:8000',
    '/comprobantes': 'http://localhost:8000',
    '/catalogo': 'http://localhost:8000',
    '/pedidos-stock': 'http://localhost:8000',
    '/whatsapp': 'http://localhost:8000',
  }
}
```

## Estructura

```
src/
├── api/                    # API client + types
│   ├── api.ts              # Fetch wrapper con manejo de errores
│   └── types.ts            # TypeScript interfaces
├── components/
│   ├── pos/                # Componentes del POS
│   │   ├── POSApp.tsx       # Layout principal
│   │   ├── pages/          # Una página por función
│   │   ├── Sidebar.tsx      # Navegación lateral
│   │   └── GaugeMeter.tsx   # Indicador de stock
│   └── ui/                 # Componentes shadcn/ui
├── hooks/
│   ├── useApi.ts           # Hook para llamadas API
│   ├── usePolling.ts       # Hook para auto-refresh
│   └── use-mobile.ts      # Responsive detection
└── lib/
    └── utils.ts            # Utilidades (cn, formatCurrency, etc.)
```

## Datos de Demo

El frontend muestra datos del backend que se auto-seedea con:
- 20 artículos en 4 rubros
- 6 clientes (incl. Consumidor Final)
- 3 vendedores
- 6 formas de pago
- 3 facturas B y 2 cotizaciones WhatsApp
- 1 caja abierta con $50,000

## Requisitos

- **Backend corriendo** en `localhost:8000`
- **Node.js 18+** y npm