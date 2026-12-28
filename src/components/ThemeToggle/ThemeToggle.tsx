import { useTheme } from '@/context/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return <button onClick={toggleTheme}>{theme === 'light' ? 'Dark' : 'Light'} theme</button>;
};

export default ThemeToggle;
