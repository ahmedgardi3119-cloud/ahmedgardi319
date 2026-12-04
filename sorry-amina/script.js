(() => {
  const screens = [...document.querySelectorAll('.screen')];
  const progress = document.getElementById('progress-bar');
  const label = document.getElementById('step-label');
  let current = 0;
  function show(index) {
    current = Math.max(0, Math.min(index, screens.length - 1));
    screens.forEach((screen, i) => {
      screen.classList.toggle('active', i === current);
      if (i === current) screen.setAttribute('aria-hidden', 'false');
      else screen.setAttribute('aria-hidden', 'true');
    });
    progress.style.width = ((current + 1) / screens.length * 100) + '%';
    label.textContent = (current + 1) + ' / ' + screens.length;
  }
  document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => show(current + 1)));
  document.getElementById('replay').addEventListener('click', () => show(0));
  document.getElementById('hug-button').addEventListener('click', () => {
    const response = document.getElementById('hug-response');
    response.textContent = 'Sending you the warmest virtual hug, Amina! ♡';
    document.getElementById('hug-button').textContent = 'Hug sent! ♥';
    document.querySelector('.hug-heart').textContent = '♥';
  });
  show(0);
})();