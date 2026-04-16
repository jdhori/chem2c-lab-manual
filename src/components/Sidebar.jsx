import { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSidebar } from '../contexts/SidebarContext';
import chapters from '../data/chapters.json';
import appendixToc from '../data/appendix-toc.json';
import '../styles/sidebar.css';

const CATEGORIES = [
  { key: 'front', label: 'Front Matter' },
  { key: 'experiment', label: 'Experiments' },
  { key: 'appendix', label: 'Appendix' },
];

const MOBILE_BREAKPOINT = 768;

function AppendixSubTOC({ tabbable, onNavigate }) {
  const [expanded, setExpanded] = useState({});

  const toggle = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <ul className="sidebar-sublinks sidebar-sublinks--expanded" role="list">
      {appendixToc.map((section) => {
        const hasChildren = section.children && section.children.length > 0;
        const isOpen = expanded[section.id] ?? true; // default open
        return (
          <li key={section.id} role="listitem">
            {hasChildren ? (
              <>
                <button
                  className="sidebar-sublink-toggle"
                  onClick={() => toggle(section.id)}
                  aria-expanded={isOpen}
                  aria-controls={`appx-sub-${section.id}`}
                  tabIndex={tabbable ? 0 : -1}
                >
                  <span className="sidebar-sublink-toggle-icon" aria-hidden="true">
                    {isOpen ? '▾' : '▸'}
                  </span>
                  <span>{section.title}</span>
                </button>
                <ul
                  id={`appx-sub-${section.id}`}
                  className={`sidebar-sublinks ${isOpen ? 'sidebar-sublinks--expanded' : ''}`}
                  role="list"
                >
                  {section.children.map((child) => (
                    <li key={child.id} role="listitem">
                      <NavLink
                        to={`/chapter/appendix#${child.id}`}
                        className="sidebar-sublink sidebar-sublink--h4"
                        tabIndex={tabbable ? 0 : -1}
                        onClick={onNavigate}
                      >
                        {child.title}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <NavLink
                to={`/chapter/appendix#${section.id}`}
                className="sidebar-sublink"
                tabIndex={tabbable ? 0 : -1}
                onClick={onNavigate}
              >
                {section.title}
              </NavLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function Sidebar() {
  const { isOpen, side, close } = useSidebar();
  const location = useLocation();
  const [expandedSections, setExpandedSections] = useState({
    front: true,
    experiment: true,
    appendix: true,
  });
  const sectionRefs = useRef({});

  const toggleSection = (key) => {
    setExpandedSections(prev => {
      const next = { ...prev, [key]: !prev[key] };
      if (next[key] && sectionRefs.current[key]) {
        setTimeout(() => {
          const firstLink = sectionRefs.current[key]?.querySelector('a, button');
          firstLink?.focus();
        }, 100);
      }
      return next;
    });
  };

  // Close the sidebar automatically after navigation on mobile.
  const closeIfMobile = () => {
    if (typeof window !== 'undefined' &&
        window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches) {
      close();
    }
  };

  // Scroll element with matching id into view after hash navigation
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    // Defer so the chapter has mounted
    const t = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
    return () => clearTimeout(t);
  }, [location.hash, location.pathname]);

  const grouped = CATEGORIES.map(cat => ({
    ...cat,
    items: chapters.filter(ch => ch.category === cat.key),
  }));

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="sidebar-overlay sidebar-overlay--mobile"
          onClick={close}
          aria-hidden="true"
        />
      )}
      <nav
        id="sidebar-nav"
        className={`sidebar ${isOpen ? 'sidebar--open' : 'sidebar--closed'} sidebar--${side}`}
        role="navigation"
        aria-label="Table of contents"
        aria-hidden={!isOpen}
      >
        <div className="sidebar-inner">
          {grouped.map(group => (
            <div key={group.key} className="sidebar-section">
              <button
                className="sidebar-section-toggle"
                onClick={() => toggleSection(group.key)}
                aria-expanded={expandedSections[group.key]}
                aria-controls={`sidebar-section-${group.key}`}
                tabIndex={isOpen ? 0 : -1}
              >
                <span className="sidebar-section-icon" aria-hidden="true">
                  {expandedSections[group.key] ? '▾' : '▸'}
                </span>
                {group.label}
              </button>
              <ul
                id={`sidebar-section-${group.key}`}
                ref={el => (sectionRefs.current[group.key] = el)}
                className={`sidebar-links ${expandedSections[group.key] ? 'sidebar-links--expanded' : ''}`}
                role="list"
              >
                {group.items.map(ch => (
                  <li key={ch.id} role="listitem">
                    <NavLink
                      to={ch.id === 'cover' ? '/' : `/chapter/${ch.id}`}
                      end={ch.id === 'cover'}
                      className={({ isActive }) =>
                        `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`
                      }
                      tabIndex={isOpen ? 0 : -1}
                      onClick={closeIfMobile}
                    >
                      {ch.title}
                    </NavLink>
                    {/* Render nested appendix TOC under the Appendix entry */}
                    {ch.id === 'appendix' && (
                      <AppendixSubTOC
                        tabbable={isOpen}
                        onNavigate={closeIfMobile}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </>
  );
}
