const routes = {
  '/': renderHome,
  '/send': renderSend,
  '/track': renderTrack,
  '/cart': renderCart,
  '/product': renderProduct
};

function navigate(path) {
  window.history.pushState({}, path, window.location.origin + path);
  handleLocation();
}

async function handleLocation() {
  const path = window.location.pathname;
  const route = routes[path] || routes['/'];
  
  // Update active links in header
  document.querySelectorAll('nav a').forEach(a => {
    if (a.getAttribute('href') === path) {
      a.classList.add('text-accent');
    } else {
      a.classList.remove('text-accent');
    }
  });

  const main = document.getElementById('main-content');
  main.innerHTML = '<div class="loading">Loading...</div>';
  
  try {
    const content = await route();
    main.innerHTML = content;
    // Execute page-specific logic
    if (path === '/') initHome();
    if (path === '/send') initSend();
    if (path === '/track') initTrack();
    if (path === '/cart') initCart();
    if (path.startsWith('/product')) initProduct();
  } catch (err) {
    main.innerHTML = `<div class="error">Error loading page: ${err.message}</div>`;
  }
}

window.onpopstate = handleLocation;
window.route = (event) => {
  event.preventDefault();
  navigate(event.target.closest('a').getAttribute('href'));
};

document.addEventListener('DOMContentLoaded', handleLocation);
