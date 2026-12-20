import { useState } from 'react';
import { ThemeToggleButton } from './ThemeToggleButton';
import { MobileMenuToggleButton } from './MobileMenuToggleButton';
import { DesktopMenu } from './DesktopMenu';
import { MobileMenu } from './MobileMenu';
import { useBodyScrollLock, useNavScrollState } from './hooks';
import './Navigation.css';

interface NavigationProps {
  currentPath: string;
}

function NavBrand({ isOpen }: Readonly<{ isOpen: boolean }>) {
  return (
    <a
      data-heatmap-target="nav.home"
      data-heatmap-state={isOpen ? 'mobile-open' : 'default'}
      href="/"
      className="nav-brand"
      aria-label="Home"
    >
      <span className="nav-brand-frame" aria-hidden="true">
        <img
          src="/assets/favicon.png"
          width={28}
          height={28}
          className="nav-brand-icon"
          alt=""
        />
      </span>
    </a>
  );
}

export function Navigation({ currentPath }: Readonly<NavigationProps>) {
  const [isOpen, setIsOpen] = useState(false);
  const { isScrolled, isHeadroomHidden } = useNavScrollState(isOpen);
  useBodyScrollLock(isOpen);

  return (
    <nav
      className={`nav ${isScrolled ? 'nav-scrolled' : 'nav-transparent'} ${isHeadroomHidden ? 'nav-headroom-hidden' : ''}`}
    >
      <div className="nav-container">
        <div className="nav-content">
          <NavBrand isOpen={isOpen} />

          <DesktopMenu currentPath={currentPath} />

          <div className="nav-mobile-controls">
            <ThemeToggleButton variant="mobile" iconKey="moon-mobile" />
            <MobileMenuToggleButton
              isOpen={isOpen}
              onClick={() => setIsOpen((open) => !open)}
            />
          </div>
        </div>
      </div>

      <MobileMenu
        isOpen={isOpen}
        currentPath={currentPath}
        onClose={() => setIsOpen(false)}
      />
    </nav>
  );
}
