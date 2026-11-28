import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Preferences } from './theme/Preferences';
import App from './App';
import './styles/global.css';
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Preferences>
        <App />
      </Preferences>
    </BrowserRouter>
  </React.StrictMode>,
);
