import { useState, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { useSidebar } from '../contexts/SidebarContext';
import chapters from '../data/chapters.json';
import '../styles/sidebar.css';

const CATEGORIES = [
  { key: 'front', label: 'Front Matter' },
  { key: 'experiment', label: 'Experiments' },
  { key: 'appendix', label: 'Appendix' },
];

export default function Sidebar() {
  const { isOpen, side, close } = useSidebar();
  const [expandedSections, setExpandedSections] = useState({ front: true, experiment: true, appendix: true });
  const sectionRefs = useRef({});

  const toggleSection = (key) => {
    setExpandedSections(prev => {
      const next = { ...prev, [key]: !prev[key] };
      if (next[key] && sectionRefs.current[key]) {
        setTimeout(() => {
          const firstLink = sectionRefs.current[key]?.querySelector('a');
          firstLink?.focus();
        }, 100);
      }
      return next;
    });
  };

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
                ref={el => sectionRefs.current[group.key] = el}
                className={`sidebar-links ${expandedSections[group.key] ? 'sidebar-links--expanded' : ''}`}
                role="list"
              >
                {group.items.map(ch => (
                  <li key={ch.id} role="listitem">
                    <NavLink
                      to={ch.id === 'cover' ? '/' : `/chapter/${ch.id}`}
                      className={({ isActive }) =>
                        `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`
                      }
                      tabIndex={isOpen ? 0 : -1}
                    >
                      {ch.title}
                    </NavLink>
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
