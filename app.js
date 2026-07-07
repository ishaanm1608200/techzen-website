/* ==========================================================================
   TECHZEN COMMUNITY WEBSITE - MAIN INTERACTIVE LOGIC (app.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initTypewriter();
  initParticles();
  initQuizWidget();
  initScrollReveal();
});

/* ==========================================================================
   1. Navbar & Mobile Menu Control
   ========================================================================== */
function initNavbar() {
  const header = document.getElementById('header');
  const menuBtn = document.getElementById('menu-btn');
  const navLinks = document.getElementById('nav-links');
  const links = navLinks.querySelectorAll('a');
  const sections = document.querySelectorAll('section');

  // Change navbar background on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    highlightActiveLink();
  });

  // Toggle Mobile Menu
  menuBtn.addEventListener('click', () => {
    menuBtn.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close Mobile Menu on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      menuBtn.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // Highlight active link based on scroll position
  function highlightActiveLink() {
    let scrollPos = window.scrollY + 200; // Offset for sticky header
    
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      
      if (scrollPos >= top && scrollPos < top + height) {
        links.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });

    // Special case for top of page (Home)
    if (window.scrollY < 100) {
      links.forEach(link => link.classList.remove('active'));
      links[0].classList.add('active');
    }
  }
}

/* ==========================================================================
   2. Typewriter Effect
   ========================================================================== */
function initTypewriter() {
  const words = [
    "We Learn.",
    "We Innovate.",
    "We Collaborate.",
    "We Compete.",
    "Code. Create. Innovate."
  ];
  
  const target = document.getElementById('hero-typewriter');
  if (!target) return;

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let delay = 150; // Typing speed

  function type() {
    const currentWord = words[wordIndex];
    
    if (isDeleting) {
      target.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
      delay = 60; // Faster deleting speed
    } else {
      target.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
      delay = 120; // Normal typing speed
    }

    if (!isDeleting && charIndex === currentWord.length) {
      // Pause at full word
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 500; // Pause before starting new word
    }

    setTimeout(type, delay);
  }

  type();
}

/* ==========================================================================
   3. Interactive Particle Mesh Background
   ========================================================================== */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  
  let particlesArray = [];
  let particleCount = 60;
  
  // Responsive particle density
  if (window.innerWidth < 768) {
    particleCount = 25;
  }

  const mouse = {
    x: null,
    y: null,
    radius: 120
  };

  // Track mouse coordinates
  window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Adjust canvas size on resize
  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    init();
  });

  // Set initial canvas dimensions
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  // Particle constructor
  class Particle {
    constructor(x, y, directionX, directionY, size, color) {
      this.x = x;
      this.y = y;
      this.directionX = directionX;
      this.directionY = directionY;
      this.size = size;
      this.color = color;
    }

    // Draw particle
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
      ctx.fillStyle = this.color;
      ctx.fill();
    }

    // Update particle properties
    update() {
      // Keep inside bounds
      if (this.x > canvas.width || this.x < 0) {
        this.directionX = -this.directionX;
      }
      if (this.y > canvas.height || this.y < 0) {
        this.directionY = -this.directionY;
      }

      // Check mouse collision / interactive push
      let dx = mouse.x - this.x;
      let dy = mouse.y - this.y;
      let distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < mouse.radius + this.size) {
        if (mouse.x < this.x && this.x < canvas.width - this.size * 10) {
          this.x += 2;
        }
        if (mouse.x > this.x && this.x > this.size * 10) {
          this.x -= 2;
        }
        if (mouse.y < this.y && this.y < canvas.height - this.size * 10) {
          this.y += 2;
        }
        if (mouse.y > this.y && this.y > this.size * 10) {
          this.y -= 2;
        }
      }

      // Normal movement
      this.x += this.directionX;
      this.y += this.directionY;
      
      this.draw();
    }
  }

  // Create particle pool
  function init() {
    particlesArray = [];
    let size = 1.5;
    
    for (let i = 0; i < particleCount; i++) {
      let x = Math.random() * (canvas.width - size * 2) + size;
      let y = Math.random() * (canvas.height - size * 2) + size;
      let directionX = (Math.random() * 0.4) - 0.2;
      let directionY = (Math.random() * 0.4) - 0.2;
      let color = 'rgba(239, 68, 68, 0.35)'; // red hue
      
      // Randomly spawn some white ones
      if (Math.random() > 0.6) {
        color = 'rgba(255, 255, 255, 0.25)'; // white hue
      }

      particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
  }

  // Draw connecting line network
  function connect() {
    let opacityValue = 1;
    let maxDistance = 140;

    for (let a = 0; a < particlesArray.length; a++) {
      for (let b = a; b < particlesArray.length; b++) {
        let dx = particlesArray[a].x - particlesArray[b].x;
        let dy = particlesArray[a].y - particlesArray[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < maxDistance) {
          opacityValue = 1 - (distance / maxDistance);
          ctx.strokeStyle = `rgba(239, 68, 68, ${opacityValue * 0.15})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
          ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
          ctx.stroke();
        }
      }
    }
  }

  // Animation loop
  function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
    }
    connect();
  }

  init();
  animate();
}

/* ==========================================================================
   4. Interactive Mini-Quiz App Engine
   ========================================================================== */
function initQuizWidget() {
  const questions = [
    {
      question: "Which of the following is an open-source hardware prototyping platform?",
      options: ["Arduino", "Raspberry Pi OS", "Intel Core i9", "Docker Container"],
      correct: 0
    },
    {
      question: "What does AI stand for in modern computing?",
      options: ["Advanced Integration", "Artificial Intelligence", "Algorithmic Indexing", "Automated Interface"],
      correct: 1
    },
    {
      question: "Which protocol is standard for secure web traffic encryption?",
      options: ["HTTP", "FTP", "HTTPS", "SMTP"],
      correct: 2
    }
  ];

  let currentQuestionIndex = 0;
  let score = 0;
  let answered = false;

  const questionNumEl = document.getElementById('quiz-question-number');
  const scoreEl = document.getElementById('quiz-score');
  const progressBarEl = document.getElementById('quiz-progress-bar');
  const questionTextEl = document.getElementById('quiz-question-text');
  const optionsContainerEl = document.getElementById('quiz-options-container');
  
  const questionAreaEl = document.getElementById('quiz-question-area');
  const resultAreaEl = document.getElementById('quiz-result-area');
  const resultScoreEl = document.getElementById('quiz-result-score');
  const resultTitleEl = document.getElementById('quiz-result-title');
  const resultDescEl = document.getElementById('quiz-result-desc');
  const resetBtn = document.getElementById('quiz-reset-btn');

  if (!questionTextEl) return;

  function loadQuestion() {
    answered = false;
    
    // Update progress bar & headers
    const progressPercent = ((currentQuestionIndex) / questions.length) * 100;
    progressBarEl.style.width = `${progressPercent}%`;
    questionNumEl.textContent = `Question ${currentQuestionIndex + 1}/${questions.length}`;
    scoreEl.textContent = `Score: ${score}`;

    // Hide result area, show question area
    questionAreaEl.style.display = 'block';
    resultAreaEl.style.display = 'none';

    // Set question text
    const currentQ = questions[currentQuestionIndex];
    questionTextEl.textContent = currentQ.question;

    // Load options
    optionsContainerEl.innerHTML = '';
    currentQ.options.forEach((option, index) => {
      const button = document.createElement('button');
      button.className = 'quiz-option';
      button.textContent = option;
      button.addEventListener('click', () => selectAnswer(index, button));
      optionsContainerEl.appendChild(button);
    });
  }

  function selectAnswer(selectedIndex, clickedButton) {
    if (answered) return;
    answered = true;

    const currentQ = questions[currentQuestionIndex];
    const optionButtons = optionsContainerEl.querySelectorAll('.quiz-option');

    if (selectedIndex === currentQ.correct) {
      score++;
      clickedButton.classList.add('correct');
      scoreEl.textContent = `Score: ${score}`;
    } else {
      clickedButton.classList.add('incorrect');
      // Highlight the correct one
      optionButtons[currentQ.correct].classList.add('correct');
    }

    // Go to next question after delay
    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        loadQuestion();
      } else {
        showResults();
      }
    }, 1500);
  }

  function showResults() {
    progressBarEl.style.width = '100%';
    questionAreaEl.style.display = 'none';
    resultAreaEl.style.display = 'flex';
    
    resultScoreEl.textContent = `${score}/${questions.length}`;
    
    if (score === questions.length) {
      resultTitleEl.textContent = "Elite Tech Prodigy!";
      resultDescEl.textContent = "Flawless score! You're ready for the QuizVerse leaderboard. Click below to register on Unstop.";
    } else if (score >= 1) {
      resultTitleEl.textContent = "Innovator in the Making!";
      resultDescEl.textContent = "Great job! A little practice is all it takes. Register for the full QuizVerse 2026 to test yourself!";
    } else {
      resultTitleEl.textContent = "Keep Learning!";
      resultDescEl.textContent = "Tech is a journey. Join the TechZen community to learn, collaborate, and try again!";
    }
  }

  function resetQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    loadQuestion();
  }

  resetBtn.addEventListener('click', resetQuiz);
  
  // Start the widget
  loadQuestion();
}

/* ==========================================================================
   5. Scroll Reveal Animations (Scroll trigger styling)
   ========================================================================== */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');

  const revealOnScroll = () => {
    for (let i = 0; i < reveals.length; i++) {
      let windowHeight = window.innerHeight;
      let elementTop = reveals[i].getBoundingClientRect().top;
      let elementVisible = 120; // Trigger when element is 120px above viewport bottom

      if (elementTop < windowHeight - elementVisible) {
        reveals[i].classList.add('active');
      }
    }
  };

  window.addEventListener('scroll', revealOnScroll);
  
  // Initial check
  revealOnScroll();
}
