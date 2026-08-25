/* ==========================================================================
   Ayushman Chakraborty Portfolio - Core Interactive Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. INITIALIZE CURSOR & ANIMATION CHECKS
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  // 2. CUSTOM DESKTOP CURSOR
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const cursorLabel = document.getElementById('cursor-label');
  
  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  
  if (!isTouchDevice && !prefersReducedMotion) {
    // Track mouse position
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Instantly position the dot
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });
    
    // Inertial lerp loop for the ring
    const renderCursor = () => {
      const lerpFactor = 0.35; // smoothness
      ringX += (mouseX - ringX) * lerpFactor;
      ringY += (mouseY - ringY) * lerpFactor;
      
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      
      requestAnimationFrame(renderCursor);
    };
    renderCursor();
    
    // Setup interactive hover states
    const setupCursorHovers = () => {
      // General interactives (scale ring slightly)
      const interactives = document.querySelectorAll('.cursor-hover-interactive, a, button, input, textarea');
      interactives.forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursorRing.classList.add('active');
        });
        el.addEventListener('mouseleave', () => {
          cursorRing.classList.remove('active');
        });
      });
      
      // Project mockups / links (displays VIEW PROJECT inside ring)
      const projectHovers = document.querySelectorAll('.cursor-hover-project');
      projectHovers.forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursorRing.classList.add('active', 'has-label');
          cursorLabel.textContent = 'EXPLORE ↗';
        });
        el.addEventListener('mouseleave', () => {
          cursorRing.classList.remove('active', 'has-label');
          cursorLabel.textContent = '';
        });
      });
      
      // Image frames / containers (displays EXPLORE inside ring)
      const exploreHovers = document.querySelectorAll('.cursor-hover-explore');
      exploreHovers.forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursorRing.classList.add('active', 'has-label');
          cursorLabel.textContent = 'EXPLORE ↗';
        });
        el.addEventListener('mouseleave', () => {
          cursorRing.classList.remove('active', 'has-label');
          cursorLabel.textContent = '';
        });
      });
    };
    
    setupCursorHovers();
  } else {
    // Hide cursors on touch screens / low-motion config
    if (cursorDot) cursorDot.style.display = 'none';
    if (cursorRing) cursorRing.style.display = 'none';
  }

  // 3. STICKY NAVBAR & ACTIVE STATE ON SCROLL (SCROLL SPY)
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section');
  const navItems = document.querySelectorAll('.nav-item');
  
  window.addEventListener('scroll', () => {
    // Add backdrop class on scroll
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    
    // Scroll Spy active tracking with group mapping
    let currentId = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      if (window.scrollY >= (sectionTop - 250)) {
        currentId = section.getAttribute('id');
      }
    });
    
    const sectionMapping = {
      'work': 'work',
      'ai-direction': 'work',
      'hackathon': 'skills',
      'skills': 'skills',
      'journey': 'journey',
      'beyond-code': 'journey',
      'about': 'about',
      'contact': 'contact'
    };
    
    const activeNavId = sectionMapping[currentId] || currentId;
    
    navItems.forEach(item => {
      item.classList.remove('active');
      const href = item.getAttribute('href');
      if (href === `#${activeNavId}`) {
        item.classList.add('active');
      }
    });
  });

  // 4. MOBILE MENU OVERLAY
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuLinks = document.querySelectorAll('.mobile-nav-item');
  
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      mobileMenu.classList.toggle('open');
      document.body.classList.toggle('no-scroll');
    });
    
    mobileMenuLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.classList.remove('no-scroll');
      });
    });
  }

  // 5. INTERSECTION OBSERVER FOR SCROLL REVEALS
  const revealElements = document.querySelectorAll('.reveal-fade-up');
  
  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Detect if entering from top or bottom of viewport
          const isEnteringFromTop = entry.boundingClientRect.top < 0;
          if (isEnteringFromTop) {
            entry.target.classList.remove('slide-up-active');
            entry.target.classList.add('slide-down-active');
          } else {
            entry.target.classList.remove('slide-down-active');
            entry.target.classList.add('slide-up-active');
          }
          // Force a reflow so browser applies starting position before transition begins
          void entry.target.offsetHeight;
          entry.target.classList.add('revealed');
        } else {
          entry.target.classList.remove('revealed');
        }
      });
    }, {
      root: null,
      threshold: 0.05,
      rootMargin: '0px 0px -20px 0px'
    });
    
    revealElements.forEach(el => revealObserver.observe(el));
  }

  // 6. ASYMMETRIC MOCKUP PARALLAX TILT EFFECT
  if (!isTouchDevice && !prefersReducedMotion) {
    const tiltContainers = document.querySelectorAll('[data-tilt]');
    
    tiltContainers.forEach(container => {
      container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left; // x coordinate relative to container
        const y = e.clientY - rect.top;  // y coordinate relative to container
        
        // Calculate percentages
        const xPercent = (x / rect.width) - 0.5; // -0.5 to 0.5
        const yPercent = (y / rect.height) - 0.5; // -0.5 to 0.5
        
        // Tilt degrees
        const tiltX = yPercent * -15; // rotate around X axis
        const tiltY = xPercent * 15;  // rotate around Y axis
        
        container.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
      });
      
      container.addEventListener('mouseleave', () => {
        container.style.transform = `rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
      });
    });
  }

  // 7. INTERACTIVE SKILLS GRID TYPOGRAPHIC CLOUD
  const skillWords = document.querySelectorAll('.skill-word');
  if (skillWords.length > 0 && !isTouchDevice && !prefersReducedMotion) {
    const container = document.querySelector('.skills-grid');
    
    container.addEventListener('mousemove', (e) => {
      const mouseX = e.clientX;
      const mouseY = e.clientY;
      
      skillWords.forEach(word => {
        const rect = word.getBoundingClientRect();
        const wordX = rect.left + rect.width / 2;
        const wordY = rect.top + rect.height / 2;
        
        const dist = Math.hypot(mouseX - wordX, mouseY - wordY);
        
        // Proportional scale shift if mouse is near
        if (dist < 180) {
          const shift = (180 - dist) / 180; // 0 to 1
          const scale = 1 + (shift * 0.15);
          const translateY = -shift * 8;
          word.style.transform = `scale(${scale}) translateY(${translateY}px)`;
          word.style.color = `rgb(255, ${Math.round(255 - (shift * 149))}, 0)`; // transition to orange
        } else {
          word.style.transform = 'scale(1) translateY(0)';
          word.style.color = ''; // reset to stylesheet value
        }
      });
    });
    
    container.addEventListener('mouseleave', () => {
      skillWords.forEach(word => {
        word.style.transform = 'scale(1) translateY(0)';
        word.style.color = '';
      });
    });
  }

  // 8. ATMOSPHERIC SNAKE GAME DEMO SEQUENCER
  const canvas = document.getElementById('snake-preview-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('snake-preview-score');
    
    // Grid settings
    const gridSize = 10;
    const tileCountX = canvas.width / gridSize;
    const tileCountY = canvas.height / gridSize;
    
    let snake = [
      { x: 10, y: 12 },
      { x: 9, y: 12 },
      { x: 8, y: 12 }
    ];
    let direction = { x: 1, y: 0 };
    let food = { x: 25, y: 12 };
    let score = 0;
    let particles = [];
    let isHovering = false;
    let gameLoop;
    
    // Spawn food randomly
    const spawnFood = () => {
      food.x = Math.floor(Math.random() * (tileCountX - 2)) + 1;
      food.y = Math.floor(Math.random() * (tileCountY - 2)) + 1;
      // Make sure food is not on snake
      snake.forEach(part => {
        if (part.x === food.x && part.y === food.y) {
          spawnFood();
        }
      });
    };
    
    // Particle class for eating animation
    class Particle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
        this.color = '#00ffcc';
        this.alpha = 1;
        this.decay = Math.random() * 0.05 + 0.03;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
      }
      draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = this.color;
        ctx.fillRect(this.x, this.y, 3, 3);
        ctx.restore();
      }
    }
    
    const triggerDebris = (gridX, gridY) => {
      const px = gridX * gridSize + gridSize/2;
      const py = gridY * gridSize + gridSize/2;
      for (let i = 0; i < 15; i++) {
        particles.push(new Particle(px, py));
      }
    };
    
    // Basic heuristic pathfinding for the AI snake
    const updateAIDirection = () => {
      const head = snake[0];
      const diffX = food.x - head.x;
      const diffY = food.y - head.y;
      
      let nextDir = { x: direction.x, y: direction.y };
      
      // Determine coordinates that approach food
      const candidates = [];
      
      if (diffX > 0 && direction.x !== -1) candidates.push({ x: 1, y: 0, weight: Math.abs(diffX) });
      if (diffX < 0 && direction.x !== 1) candidates.push({ x: -1, y: 0, weight: Math.abs(diffX) });
      if (diffY > 0 && direction.y !== -1) candidates.push({ x: 0, y: 1, weight: Math.abs(diffY) });
      if (diffY < 0 && direction.y !== 1) candidates.push({ x: 0, y: -1, weight: Math.abs(diffY) });
      
      // Sort candidates by proximity weighting
      candidates.sort((a, b) => b.weight - a.weight);
      
      // Pick best candidate that doesn't cause collision
      let chosen = false;
      for (let cand of candidates) {
        const nextX = head.x + cand.x;
        const nextY = head.y + cand.y;
        
        if (!checkSelfCollision(nextX, nextY) && !checkWallCollision(nextX, nextY)) {
          nextDir = { x: cand.x, y: cand.y };
          chosen = true;
          break;
        }
      }
      
      // Back-up path planning (if trapped, search any valid tile)
      if (!chosen) {
        const escapeRoutes = [
          { x: 1, y: 0 }, { x: -1, y: 0 },
          { x: 0, y: 1 }, { x: 0, y: -1 }
        ];
        for (let route of escapeRoutes) {
          // Check no backtrack
          if (route.x + direction.x === 0 && route.y + direction.y === 0) continue;
          
          const nextX = head.x + route.x;
          const nextY = head.y + route.y;
          if (!checkSelfCollision(nextX, nextY) && !checkWallCollision(nextX, nextY)) {
            nextDir = route;
            break;
          }
        }
      }
      
      direction = nextDir;
    };
    
    const checkSelfCollision = (x, y) => {
      // Ignore last segment since it will move out
      for (let i = 0; i < snake.length - 1; i++) {
        if (snake[i].x === x && snake[i].y === y) return true;
      }
      return false;
    };
    
    const checkWallCollision = (x, y) => {
      return x < 0 || x >= tileCountX || y < 0 || y >= tileCountY;
    };
    
    // Core game update
    const updateGame = () => {
      updateAIDirection();
      
      // Calculate next head position
      const nextX = snake[0].x + direction.x;
      const nextY = snake[0].y + direction.y;
      
      // Reset if game over
      if (checkWallCollision(nextX, nextY) || checkSelfCollision(nextX, nextY)) {
        snake = [
          { x: 10, y: 12 },
          { x: 9, y: 12 },
          { x: 8, y: 12 }
        ];
        direction = { x: 1, y: 0 };
        score = 0;
        scoreElement.textContent = '000';
        spawnFood();
        return;
      }
      
      const newHead = { x: nextX, y: nextY };
      snake.unshift(newHead);
      
      // If eats food
      if (nextX === food.x && nextY === food.y) {
        score += 10;
        scoreElement.textContent = String(score).padStart(3, '0');
        triggerDebris(food.x, food.y);
        spawnFood();
      } else {
        snake.pop(); // remove tail
      }
      
      // Update particles
      particles.forEach((p, idx) => {
        p.update();
        if (p.alpha <= 0) particles.splice(idx, 1);
      });
    };
    
    // Render loop
    const drawGame = () => {
      // Clear with subtle trails
      ctx.fillStyle = 'rgba(5, 5, 5, 0.25)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw grid lines (subtle dark grey)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < tileCountX; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
      }
      for (let j = 0; j < tileCountY; j++) {
        ctx.beginPath();
        ctx.moveTo(0, j * gridSize);
        ctx.lineTo(canvas.width, j * gridSize);
        ctx.stroke();
      }
      
      // Draw Food
      ctx.save();
      ctx.fillStyle = '#ff3b30';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#ff3b30';
      ctx.beginPath();
      const fx = food.x * gridSize + gridSize/2;
      const fy = food.y * gridSize + gridSize/2;
      ctx.arc(fx, fy, gridSize/3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      
      // Draw Snake segments
      snake.forEach((part, idx) => {
        ctx.save();
        
        // Head has glowing accent
        if (idx === 0) {
          ctx.fillStyle = '#00ffcc';
          ctx.shadowBlur = 12;
          ctx.shadowColor = '#00ffcc';
        } else {
          // Gradient fade to tail
          const alpha = 1 - (idx / snake.length) * 0.6;
          ctx.fillStyle = `rgba(0, 255, 204, ${alpha})`;
        }
        
        ctx.fillRect(part.x * gridSize + 1, part.y * gridSize + 1, gridSize - 2, gridSize - 2);
        ctx.restore();
      });
      
      // Draw particles
      particles.forEach(p => p.draw());
    };
    
    // Sequencer intervals
    const tick = () => {
      updateGame();
      drawGame();
    };
    
    // Start game preview loop
    const startGameLoop = (speed) => {
      clearInterval(gameLoop);
      gameLoop = setInterval(tick, speed);
    };
    
    // Initial load: play slowly
    spawnFood();
    startGameLoop(120);
    
    // Speed up preview on hover, slow down on exit
    const projectCard = document.getElementById('project-snake-reborn');
    const menuOverlay = document.getElementById('snake-menu-overlay');
    if (projectCard) {
      projectCard.addEventListener('mouseenter', () => {
        isHovering = true;
        if (menuOverlay) menuOverlay.classList.add('hidden');
        startGameLoop(55); // accelerate AI snake
      });
      projectCard.addEventListener('mouseleave', () => {
        isHovering = false;
        if (menuOverlay) menuOverlay.classList.remove('hidden');
        startGameLoop(120); // decelerate
      });
    }
  }

  // 9. FORM VALIDATION & SIMULATED AJAX SUBMIT
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const btnSubmit = document.getElementById('btn-submit');
  
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('form-name').value.trim();
      const email = document.getElementById('form-email').value.trim();
      const msg = document.getElementById('form-msg').value.trim();
      
      // Visual feedback loading state
      btnSubmit.disabled = true;
      btnSubmit.innerHTML = 'SENDING MESSAGE <span class="arrow">...</span>';
      formStatus.className = 'form-status';
      formStatus.textContent = '';
      
      // Simulate network request
      setTimeout(() => {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = 'SEND MESSAGE <span class="arrow">↗</span>';
        
        if (name && email && msg) {
          formStatus.classList.add('success');
          formStatus.textContent = 'Message sent successfully. I will reach out shortly!';
          contactForm.reset();
        } else {
          formStatus.classList.add('error');
          formStatus.textContent = 'An error occurred. Please verify your details.';
        }
      }, 1500);
    });
  }
});
