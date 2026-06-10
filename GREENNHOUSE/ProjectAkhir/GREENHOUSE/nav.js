document.addEventListener('DOMContentLoaded', function () {
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (!navToggle || !navMenu) {
    return;
  }

  navToggle.addEventListener('click', function (event) {
    event.preventDefault();
    event.stopPropagation();
    navMenu.classList.toggle('show-menu');
    navToggle.classList.toggle('is-open');
  });

  document.addEventListener('click', function (event) {
    if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
      navMenu.classList.remove('show-menu');
      navToggle.classList.remove('is-open');
    }
  });

  navMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      navMenu.classList.remove('show-menu');
      navToggle.classList.remove('is-open');
    });
  });
});
