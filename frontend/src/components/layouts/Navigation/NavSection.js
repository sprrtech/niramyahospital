import { matchPath } from 'react-router-dom';
import { Button, List, ListSubheader, Typography, useTheme } from '@mui/material';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ChevronDownIcon from '../../../asset/icons/ChevronDown';
import ChevronRightIcon from '../../../asset/icons/ChevronRight';
import NavItem from './NavItem';
import { useState } from 'react';
import IF from '../../ui/IF';

const renderNavItems = ({ depth = 0, items, pathname, onNavigate, collapsed }) => {
  let listSxProps = {};

  if (Array.isArray(items) && items.length > 0) {
    if (items.some((x) => Array.isArray(x.children) && x.children.length > 0)) {
      listSxProps = {
        '&::before': {
          content: '""',
          display: 'block',
          position: 'absolute',
          top: '49px',
          left: '21px',
          bottom: 0,
          borderLeft: '1px solid',
          borderLeftColor: 'primary.main',
          filter: 'brightness(50%)',
        },
      };
    }
  }

  return (
    <List sx={listSxProps} disablePadding>
      {items
        .reduce(
          // eslint-disable-next-line no-use-before-define
          (acc, item) => reduceChildRoutes({
            acc,
            item,
            pathname,
            depth,
            onNavigate,
            collapsed
          }),
          []
        )}
    </List>
  );
};

const reduceChildRoutes = ({ acc, pathname, item, depth, onNavigate, collapsed }) => {
  const key = `${item.title}-${depth}`;
  const exactMatch = item.path
    ? !!matchPath(
      {
        path: item.path,
        end: false,
      },
      pathname
    )
    : false;

  if (item.children) {
    const partialMatch = item.path
      ? !!matchPath(
        {
          path: item.path,
          end: false,
        },
        pathname
      )
      : false;

    acc.push(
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
        })}
      </NavItem>
    );
  } else {
    acc.push(
      <NavItem
        active={exactMatch}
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
  }

  return acc;
};

const NavSection = (props) => {
  const { items, pathname, title, onNavigate, collapsed, icon } = props;
  const [isExpanded, setIsExpanded] = useState(true);

  const theme = useTheme();

  return (
    <List
      subheader={
        <ListSubheader
          disableGutters
          disableSticky
          sx={{
            color: theme.palette.text.secondary,
            fontSize: '0.7rem',
            letterSpacing: '0.06em',
            lineHeight: 2.2,
            fontWeight: 700,
            textTransform: 'uppercase',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            borderRadius: '8px',
            px: 0.5,
            mt: 0.5,
            '&:hover': {
              backgroundColor: theme.palette.mode === 'light' ? 'rgba(21, 64, 110, 0.05)' : 'rgba(255, 255, 255, 0.05)',
            },
          }}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <IF condition={collapsed}>
            <Button
              endIcon={
            !isExpanded ? <ChevronRightIcon fontSize="small" /> : <ChevronDownIcon fontSize="small" />
          }
              startIcon={icon}
              sx={{
                color: `${theme.palette.text.primary}`,
                fontWeight: 'large',
                justifyContent: 'flex-start',
                textAlign: 'left',
                textTransform: 'none',
                width: `${collapsed ? '0px' : '100%'}`,
                '& svg': {
                  color: 'action.active',
                },
              }}
              variant="text"
            />
          </IF>
          <Typography sx={{ pl: 1, py: 0.8 }} color="textPrimary" variant="h6">
            {!collapsed && <b>{title}</b>}
          </Typography>

          {!collapsed && <ArrowForwardIosIcon
            sx={{
              transform: isExpanded ? 'rotate(90deg)' : '',
              fontSize: '16px'
            }}
          />}
        </ListSubheader>
      }
      // {...other}
    >
      {isExpanded && renderNavItems({
        items,
        pathname,
        onNavigate,
        collapsed,
        isExpanded
      })}
    </List>
  );
};

export default NavSection;
