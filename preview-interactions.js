/* Accessible, keyboard-operable process tabs; original content remains the source. */
(() => {
  const steps = document.querySelector('#process .steps');
  if (!steps) return;
  const panels = [...steps.children];
  const shell = document.createElement('div');
  shell.className = 'process-shell';
  steps.before(shell);
  const tabs = document.createElement('div');
  tabs.className = 'process-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Этапы работы');
  shell.append(tabs, steps);
  const progress = document.createElement('div');
  progress.className = 'process-progress';
  progress.setAttribute('role', 'progressbar');
  progress.setAttribute('aria-label', 'Прогресс этапов работы');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  const fill = document.createElement('span');
  progress.append(fill);
  tabs.after(progress);
  const buttons = panels.map((panel, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = panel.querySelector('h3').textContent;
    button.id = `process-tab-${i}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', `process-panel-${i}`);
    panel.id = `process-panel-${i}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', button.id);
    panel.tabIndex = 0;
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (i + 1) % panels.length;
      if (event.key === 'ArrowLeft') next = (i + panels.length - 1) % panels.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = panels.length - 1;
      if (next === undefined) return;
      event.preventDefault(); select(next); buttons[next].focus();
    });
    tabs.append(button);
    return button;
  });
  function select(index) {
    const percent = Math.round((index + 1) / panels.length * 100);
    fill.style.width = percent + '%';
    progress.setAttribute('aria-valuenow', String(percent));
    progress.setAttribute('aria-valuetext', `${buttons[index].textContent}: ${percent}%`);
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      buttons[i].setAttribute('aria-selected', String(i === index));
      buttons[i].tabIndex = i === index ? 0 : -1;
    });
  }
  select(0);
})();
