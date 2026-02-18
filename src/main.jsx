import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './contexts/AuthContext'
import { StorageProvider } from './contexts/StorageContext'
import { ThemeProvider } from './contexts/ThemeContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <StorageProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </StorageProvider>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
