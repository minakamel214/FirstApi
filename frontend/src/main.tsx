import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';

// استعادة المسار الأصلي بعد ما GitHub Pages يرجّع 404.html عند فتح رابط مباشر
const redirectedPath = sessionStorage.getItem('sijill:redirect');
if (redirectedPath) {
  sessionStorage.removeItem('sijill:redirect');
  window.history.replaceState(null, '', redirectedPath);
}

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <AuthProvider>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
