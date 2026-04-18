import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css' // BÜYÜK İHTİMALLE BU SATIR EKSİKTİ! Bütün sihri bu satır yapar.

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)