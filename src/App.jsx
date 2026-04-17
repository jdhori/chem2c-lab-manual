import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { FontSizeProvider } from './contexts/FontSizeContext';
import { SidebarProvider, useSidebar } from './contexts/SidebarContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import SearchBar from './components/SearchBar';
import Home from './pages/Home';
import Chapter from './pages/Chapter';
import './styles/global.css';

function AppLayout() {
  const { isOpen, side } = useSidebar();

  return (
    <div
      className={`app-layout ${isOpen ? 'sidebar-visible' : 'sidebar-collapsed'} sidebar-${side}`}
    >
      <Sidebar />
      <main id="main-content" className="main-content" role="main">
        <div className="search-wrapper">
          <SearchBar />
        </div>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chapter/:chapterId" element={<Chapter />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <FontSizeProvider>
        <SidebarProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <a href="#main-content" className="skip-link">
              Skip to main content
            </a>
            <Header />
            <AppLayout />
          </BrowserRouter>
        </SidebarProvider>
      </FontSizeProvider>
    </ThemeProvider>
  );
}
