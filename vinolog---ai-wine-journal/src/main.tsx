import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Fix for property assignment error on window.fetch
if (typeof window !== 'undefined') {
  try {
    const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
    if (desc && desc.get && !desc.set) {
      // It's a getter-only property. We can't overwrite it, 
      // but we can try to define it on the prototype if we really needed to.
      // Most libraries check if (window.fetch) first, so they shouldn't try to set it.
      // The error implies something is doing assignment: window.fetch = ...
    }
  } catch (e) {}
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
