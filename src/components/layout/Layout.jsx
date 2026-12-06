import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import ErrorBoundary from '../common/ErrorBoundary.jsx';

const Layout = () => {
  const { pathname } = useLocation();
  return (
    <div className="app-shell">
      <a href="#content" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="content" className="page-wrapper">
        <div className="container">
          {/* key resets the boundary when the route changes */}
          <ErrorBoundary key={pathname}>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
