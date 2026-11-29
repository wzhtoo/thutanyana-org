import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Preferences } from './theme/Preferences';
import App from './App';
import { AuthProvider } from './auth/AuthProvider';
import { MotionEffects } from './components/MotionEffects';
import '@fontsource-variable/manrope';
import '@fontsource/noto-sans-myanmar/myanmar-400.css';
import '@fontsource/noto-sans-myanmar/myanmar-500.css';
import '@fontsource/noto-sans-myanmar/myanmar-600.css';
import '@fontsource/noto-sans-myanmar/myanmar-700.css';
import '@fontsource-variable/noto-sans-sc';
import './styles/global.css';
import './styles/brand.css';
import './styles/single-page.css';
import './styles/navigation.css';
import './styles/dropdown.css';
import './styles/typography.css';
import './styles/scrollbars.css';
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Preferences>
        <MotionEffects />
        <AuthProvider>
          <App />
        </AuthProvider>
      </Preferences>
    </BrowserRouter>
  </React.StrictMode>,
);
