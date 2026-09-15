(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.documentElement.classList.add('js');

  var bloques = document.querySelectorAll('.revelar');

  if (!('IntersectionObserver' in window)) {
    for (var i = 0; i < bloques.length; i++) bloques[i].classList.add('visible');
    return;
  }

  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visible');
        observador.unobserve(entrada.target);
      }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });

  for (var j = 0; j < bloques.length; j++) observador.observe(bloques[j]);
})();
