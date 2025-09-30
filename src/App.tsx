// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';

const Header: React.FC = () => (
  <header className="header">
    <div className="header__container container">
      <Link to="/" className="header__logo">last.fm</Link>
      <nav className="header__nav">
        <ul className="nav__list">
          <li className="nav__item"><Link to="/" className="nav__link">Home</Link></li>
          <li className="nav__item nav__item--active"><Link to="/" className="nav__link">Music</Link></li>
          <li className="nav__item"><Link to="/search" className="nav__link">Search</Link></li>
          <li className="nav__item"><a href="#" className="nav__link">Events</a></li>
          <li className="nav__item"><a href="#" className="nav__link">Features</a></li>
        </ul>
      </nav>
      <div className="header__actions">
        <Link to="/search" className="action__search">
          <button className="action__search-btn">🔍</button>
        </Link>
        <a href="#" className="action__profile">👤</a>
      </div>
    </div>
  </header>
);

const Footer: React.FC = () => (
  <footer className="footer">
    <div className="footer__container container">
      <p>&copy; 2025 Last.fm Simplified</p>
    </div>
  </footer>
);

const App: React.FC = () => {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="*" element={<p className="main container">404 Not Found</p>} />
      </Routes>
      <Footer />
    </Router>
  );
};

export default App;