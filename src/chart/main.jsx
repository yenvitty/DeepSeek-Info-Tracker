import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import ChartApp from '@/ChartApp'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <HashRouter>
    <ChartApp />
  </HashRouter>
)
