(() => {
  const figure = document.getElementById('knapsack-inputs');
  const controls = figure.querySelector('.kn-controls');
  const caption = figure.querySelector('[data-kn-caption]');
  const captions = {
    1: 'All three inputs start with a half, so a target of one takes the first item and stops.',
    2: 'Taking both halves fills the knapsack before we know whether any quarters will arrive.',
    4: caption.textContent,
    8: 'Only the third input offers eighths. A target of eight leaves the knapsack empty on the other two inputs.'
  };

  function draw(target) {
    for (const row of figure.querySelectorAll('.kn-row')) {
      let count = 0;
      for (const item of row.querySelectorAll('[data-kn-denominator]')) {
        const accepted = count < target && Number(item.dataset.knDenominator) >= target;
        if (accepted) count += 1;
        item.classList.toggle('kn-packed', accepted);
        item.querySelector('.kn-choice').textContent = accepted ? ' (packed)' : '';
      }
      row.querySelector('[data-kn-count]').textContent = count;
    }
    caption.textContent = captions[target];
  }

  controls.addEventListener('change', (event) => draw(Number(event.target.value)));
  draw(Number(controls.querySelector('input:checked').value));
  controls.hidden = false;
})();
