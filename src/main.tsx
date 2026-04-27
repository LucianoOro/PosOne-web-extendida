import React from 'react'
import ReactDOM from 'react-dom/client'
import { POSApp } from './components/pos/POSApp'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <POSApp />
  </React.StrictMode>,
)