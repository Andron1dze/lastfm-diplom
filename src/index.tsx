// src/index.tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App'; // ← работает, только если App — default export
import './index.css';

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}