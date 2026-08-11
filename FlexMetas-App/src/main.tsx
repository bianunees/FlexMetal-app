import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import './index.css';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <App />
        <Toaster
          position="top-right"
          richColors
          toastOptions={{ style: { fontFamily: 'inherit', fontSize: 13 } }}
        />
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>
);
