import { useState } from 'react';
import { matchPath } from 'react-router-dom';
import { Box, ButtonBase, Collapse, Divider, List } from '@mui/material';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import NavItem from './NavItem';
import { motion } from '../../../theme/tokens';

const matches = (path, pathname) => (path ? !!matchPath({ path, end: false }, pathname) : false);

// When sibling paths overlap (e.g. /queue and /queue/display) only the most
// specific match is highlighted.
const bestMatchPath = (items, pathname) => {
  let best = null;
  items.forEach((item) => {
    if (!item.children && matches(item.path, pathname)) {
      if (!best || item.path.length > best.length) best = item.path;
    }
  });
  return best;
};

const renderNavItems = ({ depth = 0, items, pathname, onNavigate, collapsed }) => {
  const activePath = bestMatchPath(items, pathname);

  return (
    <List disablePadding>
      {items.map((item) => {
        const key = `${item.title}-${depth}`;

        if (item.children) {
          const partialMatch = matches(item.path, pathname);
          return (
            <NavItem
              active={partialMatch}
              depth={depth}
              icon={item.icon}
              info={item.info}
              key={key}
              open={partialMatch}
              path={item.path}
              title={item.title}
              collapsed={collapsed}
            >
              {renderNavItems({
                depth: depth + 1,
                items: item.children,
                pathname,
                onNavigate,
                collapsed,
              })}
            </NavItem>
          );
        }

        return (
          <NavItem
            active={!!item.path && item.path === activePath}
            depth={depth}
            icon={item.icon}
            info={item.info}
            key={key}
            path={item.path}
            title={item.title}
            onNavigate={onNavigate}
            collapsed={collapsed}
          />
        );
      })}
    </List>
  );
};

const NavSection = (props) => {
  const { items, pathname, title, onNavigate, collapsed, forceExpanded } = props;
  const [isExpanded, setIsExpanded] = useState(true);
  const expanded = forceExpanded || isExpanded;

  if (!items || items.length === 0) return null;

  return (
    <Box component="nav" aria-label={title} sx={{ mb: 1.5 }}>
      {collapsed ? (
        <Divider sx={{ mx: 1.5, mb: 1, mt: 0.5 }} />
      ) : (
        <ButtonBase
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={expanded}
          sx={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 1.25,
            py: 0.75,
            mb: 0.25,
            borderRadius: 1,
            color: 'text.tertiary',
            fontFamily: 'inherit',
            fontSize: '0.6875rem',
            fontWeight: 600,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            '& .section-chevron': { opacity: 0, transition: `opacity ${motion.fast}, transform ${motion.base} ${motion.ease}` },
            '&:hover': { color: 'text.secondary', '& .section-chevron': { opacity: 1 } },
          }}
        >
          <span>{title}</span>
          <KeyboardArrowDownRoundedIcon
            className="section-chevron"
            sx={{ fontSize: 16, transform: expanded ? 'none' : 'rotate(-90deg)', opacity: expanded ? 0 : '1 !important' }}
          />
        </ButtonBase>
      )}
      <Collapse in={collapsed ? true : expanded} timeout={180}>
        {renderNavItems({ items, pathname, onNavigate, collapsed })}
      </Collapse>
    </Box>
  );
};

export default NavSection;
