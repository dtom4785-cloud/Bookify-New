import React, { useState, useEffect, useRef } from 'react';
import { LayoutGrid } from 'lucide-react';

interface NavbarProps {
  onJoinWaitlist: () => void;
  onNavigate?: (sectionId: string) => void;
  currentView?: 'home' | 'about';
}

const Navbar: React.FC<NavbarProps> = ({ onJoinWaitlist, onNavigate, currentView = 'home' }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const navRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<{ [key: string]: HTMLAnchorElement | null }>({});

  const sections = [
    { id: 'home', label: 'Home' },
    { id: 'features', label: 'Features' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'faq', label: 'FAQ' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Update pill position
  const updatePillPosition = () => {
    if (currentView !== 'home') {
        setPillStyle({ left: 0, width: 0, opacity: 0 });
        return;
    }

    const activeEl = sectionRefs.current[activeSection];
    const navEl = navRef.current;
    
    if (activeEl && navEl) {
      const navRect = navEl.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      
      setPillStyle({
        left: activeRect.left - navRect.left,
        width: activeRect.width,
        opacity: 1
      });
    }
  };

  // Recalculate position when active section changes or window resizes
  useEffect(() => {
    updatePillPosition();
    window.addEventListener('resize', updatePillPosition);
    return () => window.removeEventListener('resize', updatePillPosition);
  }, [activeSection, currentView]);

  // Handle active section on scroll
  useEffect(() => {
    if (currentView !== 'home') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { 
        threshold: 0.5,
        rootMargin: "-20% 0px -20% 0px"
      }
    );

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [currentView]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (onNavigate) {
        onNavigate(id);
    }
    
    // Standard scroll behavior if we are already on home
    if (currentView === 'home') {
        setActiveSection(id);
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }
  };

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/80 backdrop-blur-md py-4 shadow-sm' 
          : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-6 flex items-center justify-between relative">
        {/* Logo */}
        <div 
          className="flex items-center gap-2 cursor-pointer z-20" 
          onClick={(e) => {
              // Cast to anchor to reuse handler type signature, though it's a div
              handleLinkClick(e as unknown as React.MouseEvent<HTMLAnchorElement>, 'home');
          }}
        >
           <img 
             src="https://ik.imagekit.io/o4knhlrim/Untitled_design__1_-removebg-preview.png?updatedAt=1769375711260" 
             alt="Bookify" 
             className="h-20 md:h-28 w-auto object-contain transition-all duration-300"
           />
        </div>

        {/* Center Nav Links - Sliding Pill Style - Absolutely Centered */}
        <div 
            ref={navRef}
            className={`hidden md:flex items-center bg-black/90 p-1.5 rounded-full absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 transition-opacity duration-300 ${currentView === 'about' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        >
            {/* The Moving Pink Pill */}
            <div 
                className="absolute bg-[#FF8FAB] rounded-full transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]"
                style={{
                    left: pillStyle.left,
                    width: pillStyle.width,
                    height: 'calc(100% - 12px)',
                    top: '6px',
                    opacity: pillStyle.opacity
                }}
            />

            {sections.map((section) => (
                <a
                    key={section.id}
                    href={`#${section.id}`}
                    ref={(el) => { sectionRefs.current[section.id] = el; }}
                    onClick={(e) => handleLinkClick(e, section.id)}
                    className={`relative z-10 px-5 py-1.5 text-sm font-semibold rounded-full transition-colors duration-200 ${
                        activeSection === section.id ? 'text-black' : 'text-gray-300 hover:text-white'
                    }`}
                >
                    {section.label}
                </a>
            ))}
        </div>

        {/* Right Actions */}
        <div className="w-[88px] hidden md:block z-20">
           {/* Spacer */}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;