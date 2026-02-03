"use client";

import React, { useEffect, useRef, useState } from 'react';

const CustomCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    // Use refs for values that change constantly to avoid re-renders
    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;
    let isMoving = false;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isMoving) {
        // Snap to position on first move to prevent flying in
        cursorX = mouseX;
        cursorY = mouseY;
        isMoving = true;
      }
    };
    
    const onMouseDown = () => setIsClicking(true);
    const onMouseUp = () => setIsClicking(false);

    // Check for clickable elements to trigger hover state
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Traverse up to 5 levels to check for clickable parents
      let el: HTMLElement | null = target;
      let foundClickable = false;
      
      for (let i = 0; i < 5; i++) {
        if (!el) break;
        
        const tagName = el.tagName;
        // Standard interactive tags
        const isInteractiveTag = ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'LABEL'].includes(tagName);
        
        // Tailwind's cursor-pointer class
        const hasCursorPointerClass = el.classList.contains('cursor-pointer');
        
        // ARIA roles
        const role = el.getAttribute('role');
        const isInteractiveRole = ['button', 'link', 'checkbox', 'switch', 'menuitem', 'option'].includes(role || '');

        if (isInteractiveTag || hasCursorPointerClass || isInteractiveRole) {
          foundClickable = true;
          break;
        }
        el = el.parentElement;
      }
      
      setIsHovering(foundClickable);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mouseover', onMouseOver);

    // High-performance animation loop
    let animationFrameId: number;

    const animate = () => {
      // Smooth lerp (Linear Interpolation) factor
      // 0.25 is snappy enough for a pointer but retains smoothness
      const ease = 0.25; 
      
      // Calculate distance
      const dx = mouseX - cursorX;
      const dy = mouseY - cursorY;

      // Only update DOM if movement is significant (optimization)
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
          cursorX += dx * ease;
          cursorY += dy * ease;
          // Use translate3d for GPU acceleration
          cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mouseover', onMouseOver);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      <div 
        ref={cursorRef}
        className="fixed top-0 left-0 z-[9999] pointer-events-none will-change-transform hidden md:block"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }} // Initial off-screen
      >
        <div className={`
            relative transition-all duration-200 ease-out origin-top-left -translate-x-[3px] -translate-y-[3px]
            ${isHovering ? 'scale-110' : 'scale-100'}
            ${isClicking ? 'scale-90 rotate-[-10deg]' : 'rotate-0'}
        `}>
           {/* Custom Pointer SVG */}
           <svg 
             width="32" 
             height="32" 
             viewBox="0 0 32 32" 
             fill="none" 
             xmlns="http://www.w3.org/2000/svg"
             className="drop-shadow-lg"
             style={{ filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.1))' }}
           >
              {/* Pointer Body - Starts at 3,3 to accommodate stroke width while remaining sharp */}
              <path 
                d="M4 4L11 23L15 15L23 11L4 4Z" 
                fill={isHovering ? "#F472B6" : "#3B82F6"} /* Pink-400 on hover, Blue-600 default */
                stroke="white" 
                strokeWidth="2.5" 
                strokeLinejoin="round"
              />
           </svg>
        </div>
      </div>
    </>
  );
};

export default CustomCursor;
