(() => {
  const desktop = matchMedia('(min-width: 60rem)');
  for (const component of document.querySelectorAll('.expandable')) {
    const toggle = component.querySelector('.list-toggle');
    const label = toggle.querySelector('span');
    const grid = document.getElementById(toggle.getAttribute('aria-controls'));
    const cards = [...grid.children];
    let expanded = false;
    const previewLimit = () => Number(desktop.matches ? component.dataset.previewDesktop : component.dataset.previewMobile);

    function render() {
      const limit = previewLimit();
      const visible = expanded ? cards.length : limit;
      cards.forEach((card, index) => {
        const hidden = index >= visible;
        if (card.hidden === hidden) return;

        if (!hidden) {
          const deferredImage = card.querySelector('template');
          deferredImage?.replaceWith(deferredImage.content);
        }
        card.hidden = hidden;
      });
      toggle.hidden = cards.length <= limit;
      toggle.setAttribute('aria-expanded', String(expanded));
      label.textContent = expanded ? 'نمایش کمتر' : toggle.dataset.more;
    }

    toggle.addEventListener('click', () => {
      expanded = !expanded;
      render();
      grid.classList.toggle('is-expanding', expanded);

      if (expanded) {
        const firstNewCard = cards[previewLimit()];
        firstNewCard.tabIndex = -1;
        firstNewCard.focus({ preventScroll: true });
      } else {
        toggle.focus({ preventScroll: true });
        toggle.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    });
    desktop.addEventListener('change', render);
    render();
  }
})();
