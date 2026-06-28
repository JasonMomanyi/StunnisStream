import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import SpatialNavigation from 'spatial-navigation-js';

// Initialize spatial navigation for Android TV / Smart TV D-Pad support
SpatialNavigation.init();
SpatialNavigation.add({
  selector: 'button, a, input, select, .focusable'
});
SpatialNavigation.makeFocusable();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
