import { Routes, Route, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import Layout from './components/Layout';
import Home from './pages/Home';
import Movies from './pages/Movies';
import Series from './pages/Series';
import Watch from './pages/Watch';
import Search from './pages/Search';
import LordStunnis from './pages/LordStunnis';
import Settings from './pages/Settings';
import Watchlist from './pages/Watchlist';
import './App.css';

function App() {
  const location = useLocation();

  return (
    <GoogleOAuthProvider clientId="849001101081-hbpu149i4esili21hjodk4ml4iahg622.apps.googleusercontent.com">
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="movies" element={<Movies />} />
          <Route path="series" element={<Series />} />
          <Route path="watch" element={<Watch key={location.search} />} />
          <Route path="search" element={<Search />} />
          <Route path="lord_stunnis" element={<LordStunnis />} />
          <Route path="settings" element={<Settings />} />
          <Route path="watchlist" element={<Watchlist />} />
          {/* Fallback for now */}
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </GoogleOAuthProvider>
  );
}

export default App;
