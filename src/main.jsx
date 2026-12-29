import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@fontsource-variable/inter-tight';
import '@fontsource-variable/geist';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';

import App from './App.jsx';
import './styles.css';
import './theme.css';

const container = document.getElementById('root');
// Remove the static brand content in index.html before the app mounts.
container.replaceChildren();

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
