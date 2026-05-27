/* Álex Arteaga — Adiestrador canino en Mataró */

document.addEventListener('DOMContentLoaded', () => {

  // 1. Navbar & Theme
  const navbar = document.querySelector('.navbar');
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const themeToggle = document.querySelector('.theme-toggle');

  window.addEventListener('scroll', () => { navbar.classList.toggle('scrolled', window.scrollY > 50); });
  menuToggle.addEventListener('click', () => { menuToggle.classList.toggle('active'); navMenu.classList.toggle('active'); });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => { menuToggle.classList.remove('active'); navMenu.classList.remove('active'); });
  });
  const savedTheme = localStorage.getItem('theme');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme', (savedTheme === 'dark' || (!savedTheme && systemDark)) ? 'dark' : 'light');
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // 2. Before/After Slider
  const sliderContainer = document.querySelector('.comparison-slider');
  const afterImage = document.querySelector('.image-after');
  const handle = document.querySelector('.slider-handle');
  if (sliderContainer && afterImage && handle) {
    let isDragging = false;
    const move = (x) => {
      const rect = sliderContainer.getBoundingClientRect();
      const pct = Math.min(100, Math.max(0, ((x - rect.left) / rect.width) * 100));
      afterImage.style.clipPath = `polygon(0 0,${pct}% 0,${pct}% 100%,0 100%)`;
      handle.style.left = `${pct}%`;
    };
    sliderContainer.addEventListener('mousedown', e => { isDragging = true; move(e.clientX); });
    window.addEventListener('mouseup', () => { isDragging = false; });
    sliderContainer.addEventListener('mousemove', e => { if (isDragging) move(e.clientX); });
    sliderContainer.addEventListener('touchstart', e => { isDragging = true; if (e.touches[0]) move(e.touches[0].clientX); });
    window.addEventListener('touchend', () => { isDragging = false; });
    sliderContainer.addEventListener('touchmove', e => { if (isDragging && e.touches[0]) move(e.touches[0].clientX); });
  }

  // 3. Quiz
  const quizData = [
    {
      question: "¿Qué edad tiene tu perro?",
      options: [
        { text: "Menos de 6 meses (Cachorro)", score: "puppy" },
        { text: "De 6 meses a 2 años (Joven)", score: "obedience" },
        { text: "Más de 2 años (Adulto)", score: "obedience" }
      ]
    },
    {
      question: "¿Cuál es el principal problema de comportamiento?",
      options: [
        { text: "Muerde cosas, hace sus necesidades en casa o llora mucho", score: "puppy" },
        { text: "Tira de la correa o no acude cuando lo llamo", score: "obedience" },
        { text: "Ladra en exceso, tiene miedo o es reactivo", score: "behavior" },
        { text: "Ansiedad por separación o comportamientos destructivos", score: "behavior" }
      ]
    },
    {
      question: "¿Cómo reacciona ante personas o perros desconocidos?",
      options: [
        { text: "Con curiosidad y alegría, quiere jugar", score: "obedience" },
        { text: "Tranquilo, los ignora", score: "obedience" },
        { text: "Se asusta, se esconde o tiembla", score: "behavior" },
        { text: "Se altera, ladra, gruñe o tira con fuerza", score: "behavior" }
      ]
    },
    {
      question: "¿Cuánta actividad recibe diariamente tu perro?",
      options: [
        { text: "Paseos cortos y poco juego (menos de 30 min)", score: "obedience" },
        { text: "Actividad moderada (alrededor de 1 hora)", score: "obedience" },
        { text: "Mucho ejercicio pero sigue nervioso o hiperactivo", score: "behavior" }
      ]
    }
  ];

  let currentStep = 0;
  const userAnswers = [];
  const quizStep = document.getElementById('quiz-step');
  const quizQuestion = document.getElementById('quiz-question');
  const quizOptions = document.getElementById('quiz-options');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const progressFill = document.getElementById('progress-fill');
  const stepCount = document.getElementById('step-count');
  const quizResult = document.getElementById('quiz-result');
  const resultTitle = document.getElementById('result-title');
  const resultDesc = document.getElementById('result-desc');
  const recTitle = document.getElementById('rec-title');
  const recDesc = document.getElementById('rec-desc');
  const btnRestart = document.getElementById('btn-restart');
  const btnSelectResultPackage = document.getElementById('btn-select-result-package');

  function initQuiz() {
    if (!quizStep) return;
    currentStep = 0; userAnswers.length = 0;
    quizResult.classList.remove('active'); quizStep.classList.add('active');
    btnPrev.style.visibility = 'hidden'; btnNext.innerText = 'Siguiente';
    showQuestion();
  }

  function showQuestion() {
    const q = quizData[currentStep];
    quizQuestion.innerText = q.question;
    quizOptions.innerHTML = '';
    progressFill.style.width = `${(currentStep / quizData.length) * 100}%`;
    stepCount.innerText = `Paso ${currentStep + 1} de ${quizData.length}`;
    q.options.forEach((opt, idx) => {
      const el = document.createElement('div');
      el.classList.add('quiz-option');
      if (userAnswers[currentStep] === idx) el.classList.add('selected');
      el.innerHTML = `<div class="quiz-radio"></div><div class="quiz-option-text">${opt.text}</div>`;
      el.addEventListener('click', () => {
        document.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
        el.classList.add('selected'); userAnswers[currentStep] = idx; btnNext.disabled = false;
      });
      quizOptions.appendChild(el);
    });
    btnNext.disabled = userAnswers[currentStep] === undefined;
    btnPrev.style.visibility = currentStep === 0 ? 'hidden' : 'visible';
    btnNext.innerText = currentStep === quizData.length - 1 ? 'Ver Resultado' : 'Siguiente';
  }

  if (btnNext) btnNext.addEventListener('click', () => { if (currentStep < quizData.length - 1) { currentStep++; showQuestion(); } else showResults(); });
  if (btnPrev) btnPrev.addEventListener('click', () => { if (currentStep > 0) { currentStep--; showQuestion(); } });
  if (btnRestart) btnRestart.addEventListener('click', initQuiz);

  function showResults() {
    quizStep.classList.remove('active'); quizResult.classList.add('active');
    progressFill.style.width = '100%'; stepCount.innerText = 'Resultado';
    const scores = { puppy: 0, obedience: 0, behavior: 0 };
    userAnswers.forEach((ai, qi) => { scores[quizData[qi].options[ai].score]++; });
    let rec = 'obedience';
    if (scores.puppy >= scores.obedience && scores.puppy >= scores.behavior) rec = 'puppy';
    else if (scores.behavior >= scores.obedience) rec = 'behavior';
    if (rec === 'puppy') {
      resultTitle.innerText = "Educación para Cachorros";
      resultDesc.innerText = "Tu cachorro está en la etapa ideal para aprender. Empezar bien ahora es la mejor forma de evitar problemas de conducta en la edad adulta.";
      recTitle.innerText = "Recomendado: Educación de Cachorros";
      recDesc.innerText = "Socialización, control de mordida, higiene en casa y comandos básicos. Un inicio sólido en Mataró para toda la vida.";
      btnSelectResultPackage.setAttribute('data-target-package', 'puppy');
    } else if (rec === 'behavior') {
      resultTitle.innerText = "Consultoría y Modificación de Conducta";
      resultDesc.innerText = "Tu perro muestra señales de estrés, miedo o reactividad. Necesita un enfoque especializado que trabaje la causa real del problema.";
      recTitle.innerText = "Recomendado: Consultoría de Conducta";
      recDesc.innerText = "Sesiones personalizadas para desensibilizar y trabajar la confianza de tu perro de forma segura y progresiva.";
      btnSelectResultPackage.setAttribute('data-target-package', 'behavior');
    } else {
      resultTitle.innerText = "Adiestramiento Básico";
      resultDesc.innerText = "Tu perro tiene buena disposición pero necesita mejorar su respuesta a los comandos. El paseo y la convivencia pueden ser mucho más agradables.";
      recTitle.innerText = "Recomendado: Adiestramiento Básico";
      recDesc.innerText = "Correa suelta, llamada fiable, quietud en público. Un programa práctico para el día a día en Mataró y el Maresme.";
      btnSelectResultPackage.setAttribute('data-target-package', 'obedience');
    }
  }

  if (btnSelectResultPackage) {
    btnSelectResultPackage.addEventListener('click', () => {
      selectPackage(btnSelectResultPackage.getAttribute('data-target-package'));
      document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
    });
  }
  initQuiz();

  // 4. Calculator
  const pkgPuppy = document.getElementById('pkg-puppy');
  const pkgObedience = document.getElementById('pkg-obedience');
  const pkgBehavior = document.getElementById('pkg-behavior');
  const rangeSessions = document.getElementById('range-sessions');
  const sessionCountVal = document.getElementById('session-count-val');
  const addonHome = document.getElementById('addon-home');
  const addonSupport = document.getElementById('addon-support');
  const addonMaterials = document.getElementById('addon-materials');
  const summaryPackageName = document.getElementById('summary-package-name');
  const summaryPackagePrice = document.getElementById('summary-package-price');
  const summarySessionsCount = document.getElementById('summary-sessions-count');
  const summarySessionsPrice = document.getElementById('summary-sessions-price');
  const summaryAddonsList = document.getElementById('summary-addons-list');
  const summaryAddonsPrice = document.getElementById('summary-addons-price');
  const summaryTotalPrice = document.getElementById('summary-total-price');
  const btnBookSession = document.getElementById('btn-book-session');

  const packages = {
    puppy:    { name: "Educación Cachorros",      basePrice: 180, baseSessions: 4, extra: 40 },
    obedience:{ name: "Adiestramiento Básico",     basePrice: 200, baseSessions: 4, extra: 45 },
    behavior: { name: "Modificación de Conducta",  basePrice: 260, baseSessions: 5, extra: 50 }
  };
  let activePackage = 'puppy';

  function selectPackage(key) {
    activePackage = key;
    [pkgPuppy, pkgObedience, pkgBehavior].forEach(el => { if (el) el.classList.remove('selected'); });
    const t = document.getElementById(`pkg-${key}`);
    if (t) t.classList.add('selected');
    calculateCosts();
  }

  function setupCalc() {
    if (!pkgPuppy) return;
    pkgPuppy.addEventListener('click', () => selectPackage('puppy'));
    pkgObedience.addEventListener('click', () => selectPackage('obedience'));
    pkgBehavior.addEventListener('click', () => selectPackage('behavior'));
    rangeSessions.addEventListener('input', e => { sessionCountVal.innerText = e.target.value; calculateCosts(); });
    [addonHome, addonSupport, addonMaterials].forEach(a => { if (a) a.addEventListener('click', () => { a.classList.toggle('selected'); calculateCosts(); }); });
    if (btnBookSession) {
      btnBookSession.addEventListener('click', () => {
        const pkg = packages[activePackage];
        const msg = `Hola Álex, me gustaría información sobre el programa: *${pkg.name}* con *${rangeSessions.value} sesiones*. Presupuesto estimado: *${summaryTotalPrice.innerText}*.`;
        const cm = document.getElementById('message');
        if (cm) cm.value = msg;
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  function calculateCosts() {
    if (!rangeSessions) return;
    const pkg = packages[activePackage];
    const sessions = parseInt(rangeSessions.value);
    const extra = Math.max(0, sessions - pkg.baseSessions);
    const sessionsCost = extra * pkg.extra;
    let addonsTotal = 0; const addonsNames = [];
    if (addonHome && addonHome.classList.contains('selected')) { addonsTotal += 45; addonsNames.push("A domicilio (+45€)"); }
    if (addonSupport && addonSupport.classList.contains('selected')) { addonsTotal += 50; addonsNames.push("Soporte WA (+50€)"); }
    if (addonMaterials && addonMaterials.classList.contains('selected')) { addonsTotal += 30; addonsNames.push("Material (+30€)"); }
    const total = pkg.basePrice + sessionsCost + addonsTotal;
    if (summaryPackageName) {
      summaryPackageName.innerText = pkg.name;
      summaryPackagePrice.innerText = `${pkg.basePrice}€`;
      summarySessionsCount.innerText = `${sessions} ses. (${pkg.baseSessions} base + ${extra} extra)`;
      summarySessionsPrice.innerText = `+${sessionsCost}€`;
      summaryAddonsList.innerText = addonsNames.length > 0 ? addonsNames.join(', ') : 'Ninguno';
      summaryAddonsPrice.innerText = `+${addonsTotal}€`;
      summaryTotalPrice.innerText = `~${total}€`;
    }
  }

  setupCalc(); calculateCosts();

  // 5. FAQ
  document.querySelectorAll('.faq-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const isActive = item.classList.contains('active');
      document.querySelectorAll('.faq-item').forEach(el => { el.classList.remove('active'); el.querySelector('.faq-body').style.maxHeight = null; });
      if (!isActive) { item.classList.add('active'); const b = item.querySelector('.faq-body'); b.style.maxHeight = b.scrollHeight + 'px'; }
    });
  });

  // 6. Contact Form
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const message = document.getElementById('message').value.trim();
      if (!name || !message) { formStatus.innerText = "Por favor rellena los campos obligatorios."; formStatus.className = "form-status error"; formStatus.style.display = 'block'; return; }
      formStatus.innerText = "¡Gracias! Álex te responderá en breve.";
      formStatus.className = "form-status success";
      formStatus.style.display = 'block';
      contactForm.reset();
      setTimeout(() => { formStatus.style.display = 'none'; }, 5000);
    });
  }

});
