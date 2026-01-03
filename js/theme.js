import { THEME_KEY, elements } from './state.js';

export function initializeTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.body.classList.add('dark-mode');
        elements.themeToggle.innerText = '🌙';
    } else {
        document.body.classList.remove('dark-mode');
        elements.themeToggle.innerText = '🌞';
    }
}

export function toggleTheme() {
    const isDarkMode = document.body.classList.toggle('dark-mode');
    const theme = isDarkMode ? 'dark' : 'light';
    localStorage.setItem(THEME_KEY, theme);
    elements.themeToggle.innerText = isDarkMode ? '🌙' : '🌞';
}
