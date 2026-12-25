import { visibleTasks } from './tasks';

const menu = document.querySelector<HTMLButtonElement>('.menu')!;
const nav = document.querySelector('header nav')!;
function setMenu(open: boolean) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const theme = document.querySelector<HTMLButtonElement>('.theme')!;
function reflectTheme() {
  const night = document.documentElement.hasAttribute('data-night');
  theme.setAttribute('aria-pressed', String(night));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', night ? '#04101e' : '#ffffff');
  return night;
}
reflectTheme();
theme.hidden = false;
theme.onclick = () => {
  document.documentElement.toggleAttribute('data-night');
  const night = reflectTheme();
  try {
    localStorage.setItem('starlight-theme', night ? 'dark' : 'light');
  } catch {
    /* Storage is optional. */
  }
};

const tabs = document.querySelectorAll<HTMLButtonElement>('.tabs button');
function selectExample(selected: HTMLButtonElement) {
  for (const tab of tabs) {
    tab.setAttribute('aria-pressed', String(tab === selected));
    document.getElementById(tab.getAttribute('aria-controls')!)!.hidden = tab !== selected;
  }
}
tabs.forEach((tab) => (tab.onclick = () => selectExample(tab)));
document.querySelector('.demo-query')!.addEventListener('click', () => selectExample(tabs[0]!));

document.querySelectorAll<HTMLElement>('.snippet').forEach((panel) => {
  const button = panel.querySelector('button')!;
  const code = panel.querySelector('code')!;
  const status = panel.querySelector('[role=status]')!;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      status.textContent = 'Copied';
    } catch {
      window.getSelection()?.selectAllChildren(code);
      status.textContent = 'Copy selected text';
    }
    window.setTimeout(() => {
      status.textContent = '';
    }, 2000);
  };
});

// Both panels simulate the same query. No app data or credentials leave the browser.
const users = document.querySelectorAll<HTMLButtonElement>('.switch button');
const rows = document.querySelectorAll<HTMLElement>('[data-owner]');
const policy = document.querySelector<HTMLInputElement>('.demo input')!;
function showTasks() {
  const user = document.querySelector<HTMLElement>('.switch [aria-pressed=true]')!.dataset.user!;
  const visible = visibleTasks(user, policy.checked);
  const count = visible.length;
  for (const row of rows) {
    row.hidden = !visible.some((task) => task.owner === row.dataset.owner);
  }
  document.querySelector('.demo p')!.textContent =
    `${count} of ${rows.length} rows visible to ${user} · Simulated data`;
  document.querySelector('.result')!.textContent = `// Demo · ${user} · ${count} rows returned`;
}
users.forEach(
  (button) =>
    (button.onclick = () => {
      users.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      showTasks();
    }),
);
policy.onchange = showTasks;
showTasks();
