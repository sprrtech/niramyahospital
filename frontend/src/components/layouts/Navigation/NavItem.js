import { useState } from 'react';
import { NavLink as RouterLink } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Box, ButtonBase, Collapse, ListItem, Tooltip } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';
import KeyboardArrowRightRoundedIcon from '@mui/icons-material/KeyboardArrowRightRounded';
import { motion, radius } from '../../../theme/tokens';

// One row in the sidebar. Leaf rows link to a route; branch rows expand.
const ItemButton = styled(ButtonBase, {
  shouldForwardProp: (prop) => !['active', 'collapsed', 'depth'].includes(prop),
})(({ theme, active, collapsed, depth }) => {
  const t = theme.tokens;
  return {
    position: 'relative',
    width: '100%',
    minHeight: 34,
    display: 'flex',
    alignItems: 'center',
    justifyContent: collapsed ? 'center' : 'flex-start',
    gap: 10,
    padding: collapsed ? '8px 0' : `7px 10px 7px ${10 + depth * 14}px`,
    marginBottom: 1,
    borderRadius: radius.sm,
    fontFamily: theme.typography.fontFamily,
    fontSize: '0.8125rem',
    fontWeight: active ? 600 : 500,
    letterSpacing: '-0.005em',
    textAlign: 'left',
    color: active ? t.onPrimary : t.textSecondary,
    backgroundColor: active ? t.primary : 'transparent',
    backgroundImage: active && t.mode !== 'dark' ? 'linear-gradient(120deg, #0F52AE 0%, #1478B8 70%, #1E9A55 130%)' : 'none',
    boxShadow: active ? `0 4px 12px ${alpha(t.primary, 0.28)}` : 'none',
    transition: `background-color ${motion.fast} ${motion.ease}, color ${motion.fast} ${motion.ease}`,
    '& .nav-icon': {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      width: 20,
      height: 20,
      color: active ? t.onPrimary : t.textTertiary,
      transition: `color ${motion.fast} ${motion.ease}`,
      '& svg': { fontSize: 18 },
    },
    '&:hover': {
      color: active ? t.onPrimary : t.text,
      backgroundColor: active ? t.primaryHover : (t.mode === 'dark' ? 'rgba(255,255,255,0.04)' : alpha(t.primary, 0.06)),
      '& .nav-icon': { color: active ? t.onPrimary : t.primary },
    },
    '&.Mui-focusVisible': { boxShadow: `0 0 0 2px ${t.ring}` },
    // Count badge (passed as `info`)
    '& .nav-badge': {
      flexShrink: 0,
      minWidth: 22,
      height: 18,
      padding: '0 6px',
      borderRadius: 9,
      fontSize: '0.6875rem',
      fontWeight: 650,
      lineHeight: '18px',
      textAlign: 'center',
      fontVariantNumeric: 'tabular-nums',
      color: active ? t.primary : t.onPrimary,
      backgroundColor: active ? t.onPrimary : t.primary,
    },
  };
});

const Label = ({ children }) => (
  <Box
    component="span"
    sx={{ flexGrow: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
  >
    {children}
  </Box>
);

const NavItem = (props) => {
  const {
    active,
    children,
    depth,
    icon,
    info,
    open: openProp,
    path,
    title,
    onNavigate,
    collapsed,
  } = props;
  const [open, setOpen] = useState(openProp);
  const isCollapsed = Boolean(collapsed);

  const iconNode = icon ? <span className="nav-icon">{icon}</span> : null;

  const withTooltip = (node) => (isCollapsed ? (
    <Tooltip title={title} placement="right" enterDelay={0}>
      {node}
    </Tooltip>
  ) : node);

  // Branch
  if (children) {
    return (
      <ListItem disableGutters sx={{ display: 'block', py: 0 }}>
        {withTooltip(
          <ItemButton
            active={false}
            collapsed={isCollapsed ? 1 : 0}
            depth={depth}
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
          >
            {iconNode}
            {!isCollapsed && <Label>{title}</Label>}
            {!isCollapsed && info}
            {!isCollapsed && (
              <KeyboardArrowRightRoundedIcon
                sx={{
                  fontSize: 18,
                  color: 'text.tertiary',
                  transition: `transform ${motion.base} ${motion.ease}`,
                  transform: open ? 'rotate(90deg)' : 'none',
                }}
              />
            )}
          </ItemButton>
        )}
        <Collapse in={open} timeout={180}>{children}</Collapse>
      </ListItem>
    );
  }

  // Leaf
  return (
    <ListItem disableGutters sx={{ display: 'block', py: 0 }}>
      {withTooltip(
        <ItemButton
          component={path ? RouterLink : 'button'}
          to={path}
          active={active ? 1 : 0}
          collapsed={isCollapsed ? 1 : 0}
          depth={depth}
          onClick={() => onNavigate && onNavigate(path)}
          aria-current={active ? 'page' : undefined}
        >
          {iconNode}
          {!isCollapsed && <Label>{title}</Label>}
          {!isCollapsed && info}
        </ItemButton>
      )}
    </ListItem>
  );
};

NavItem.propTypes = {
  active: PropTypes.bool,
  children: PropTypes.node,
  depth: PropTypes.number.isRequired,
  icon: PropTypes.node,
  info: PropTypes.node,
  open: PropTypes.bool,
  path: PropTypes.string,
  title: PropTypes.string.isRequired,
};

NavItem.defaultProps = {
  active: false,
  open: false,
};

export default NavItem;
