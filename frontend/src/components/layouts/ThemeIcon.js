import { IconButton, Tooltip } from '@mui/material';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import { THEMES } from '../../utils/constants';
import useSettings from '../../hooks/useSettings';

// Light / dark toggle. Saves through the same settings store as before.
const ThemeIcon = () => {
  const { settings, saveSettings } = useSettings();
  const isDark = settings.theme === THEMES.DARK || settings.theme === THEMES.NATURE;

  const handleToggle = () => {
    saveSettings({
      compact: settings.compact,
      direction: settings.direction,
      responsiveFontSizes: settings.responsiveFontSizes,
      roundedCorners: settings.roundedCorners,
      theme: isDark ? THEMES.LIGHT : THEMES.DARK,
    });
  };

  return (
    <Tooltip title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
      <IconButton onClick={handleToggle} aria-label="Toggle light and dark theme" sx={{ color: 'text.secondary' }}>
        {isDark ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
      </IconButton>
    </Tooltip>
  );
};

export default ThemeIcon;
