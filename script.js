const page = location.pathname.split('/').pop() || 'index.html';

document.querySelectorAll('.nav-links a').forEach(link => {
  const target = link.getAttribute('href');

  if (
    target === page ||
    (page === '' && target === 'index.html')
  ) {
    link.classList.add('active');
  }
});


const menuBtn = document.querySelector('.menu-btn');
const navLinks = document.querySelector('.nav-links');

if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}


const themeBtn = document.querySelector('.theme-btn');
const savedTheme = localStorage.getItem('mbongiseni-theme');

if (savedTheme === 'light') {
  document.body.classList.add('light');
}

if (themeBtn) {

  const updateIcon = () => {
    themeBtn.textContent =
      document.body.classList.contains('light')
        ? '☾'
        : '☀';
  };

  updateIcon();

  themeBtn.addEventListener('click', () => {

    document.body.classList.toggle('light');

    localStorage.setItem(
      'mbongiseni-theme',
      document.body.classList.contains('light')
        ? 'light'
        : 'dark'
    );

    updateIcon();

  });

}


const clock = document.getElementById('clock');

function updateClock() {

  if (!clock) return;

  clock.textContent = new Intl.DateTimeFormat('en-ZA', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(new Date());

}

updateClock();

setInterval(updateClock, 1000);


const year = document.getElementById('year');

if (year) {
  year.textContent = new Date().getFullYear();
}


const modal = document.getElementById('welcomeModal');
const closeModal = document.getElementById('closeModal');

if (
  modal &&
  !sessionStorage.getItem('mbongiseni-welcomed')
) {

  setTimeout(() => {
    modal.classList.add('show');
  }, 900);

}


if (closeModal) {

  closeModal.addEventListener('click', () => {

    modal.classList.remove('show');

    sessionStorage.setItem(
      'mbongiseni-welcomed',
      'yes'
    );

  });

}


document.querySelectorAll('[data-toggle]').forEach(button => {

  button.addEventListener('click', () => {

    const target =
      document.getElementById(button.dataset.toggle);

    if (!target) return;

    const hidden = target.hasAttribute('hidden');

    target.toggleAttribute('hidden');

    button.textContent =
      hidden
        ? 'Show less'
        : 'Read more';

  });

});


const revealItems =
  document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {

  const observer =
    new IntersectionObserver(
      entries => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add('visible');

            observer.unobserve(entry.target);

          }

        });

      },
      {
        threshold: .12
      }
    );

  revealItems.forEach(item => {
    observer.observe(item);
  });

} else {

  revealItems.forEach(item => {
    item.classList.add('visible');
  });

}


let slideIndex = 0;

const slides =
  document.querySelectorAll('.slide');

const dots =
  document.querySelectorAll('.dot');


function showSlide(index) {

  if (!slides.length) return;

  slideIndex =
    (index + slides.length) % slides.length;

  slides.forEach((slide, i) => {

    slide.classList.toggle(
      'active',
      i === slideIndex
    );

  });

  dots.forEach((dot, i) => {

    dot.classList.toggle(
      'active',
      i === slideIndex
    );

  });

}


dots.forEach((dot, i) => {

  dot.addEventListener(
    'click',
    () => showSlide(i)
  );

});


if (slides.length) {

  showSlide(0);

  setInterval(
    () => showSlide(slideIndex + 1),
    5000
  );

}


document.querySelectorAll('.gallery-item').forEach(item => {

  item.addEventListener('click', () => {

    const img = item.querySelector('img');

    if (!img) return;

    const viewer =
      document.createElement('div');

    viewer.className = 'modal show';

    viewer.innerHTML = `
      <div class="modal-box" style="padding:14px">

        <img
          src="${img.src}"
          alt="${img.alt}"
          style="max-height:78vh;width:100%;object-fit:contain;border-radius:14px"
        >

        <button
          class="btn"
          style="margin-top:12px;width:100%"
        >
          Close
        </button>

      </div>
    `;

    document.body.appendChild(viewer);

    viewer.addEventListener('click', e => {

      if (
        e.target === viewer ||
        e.target.closest('button')
      ) {

        viewer.remove();

      }

    });

  });

});


const form =
  document.getElementById('contactForm');

const formMessage =
  document.getElementById('formMessage');


if (form) {

  form.addEventListener('submit', e => {

    e.preventDefault();

    if (!form.checkValidity()) {

      form.reportValidity();

      return;

    }

    if (formMessage) {

      formMessage.style.display = 'block';

      formMessage.textContent =
        'Thanks! Your message has been validated successfully.';

    }

    form.reset();

  });

}


const toast =
  document.getElementById('toast');


document.querySelectorAll('[data-toast]').forEach(btn => {

  btn.addEventListener('click', () => {

    if (!toast) return;

    toast.textContent =
      btn.dataset.toast;

    toast.classList.add('show');

    setTimeout(() => {

      toast.classList.remove('show');

    }, 2800);

  });

});


document.querySelectorAll('.socials').forEach(socials => {

  if (socials.querySelector('[data-cv-link]')) {
    return;
  }

  const cvLink =
    document.createElement('a');

  cvLink.href =
    './assets/Mbongiseni_Nkambule_Resume.pdf';

  cvLink.target = '_blank';

  cvLink.rel = 'noopener';

  cvLink.textContent = 'CV';

  cvLink.setAttribute('data-cv-link', 'true');

  socials.appendChild(cvLink);

});