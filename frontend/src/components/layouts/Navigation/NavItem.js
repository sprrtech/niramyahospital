import { useState } from 'react';
import { NavLink as RouterLink } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Box, Button, Collapse, ListItem, Popover, Stack, Typography, useTheme } from '@mui/material';
import ChevronDownIcon from '../../../asset/icons/ChevronDown';
import ChevronRightIcon from '../../../asset/icons/ChevronRight';
// import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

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
    isAuthorized,
    collapsed,
    ...other
  } = props;
  const [open, setOpen] = useState(openProp);
  const [anchorEl, setAnchorEl] = useState(null);
  const openPopver = Boolean(anchorEl);
  const theme = useTheme();

  const handlePopoverOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  let paddingLeft = 16;

  if (depth > 0) {
    paddingLeft = 32 + 8 * depth;
  }

  const showPopover = (
    <Popover
      id="mouse-over-popover"
      sx={{
        pointerEvents: 'none',
      }}
      open={openPopver}
      anchorEl={anchorEl}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'center',
      }}
      // transformOrigin={{
      //   vertical: 'center',
      //   horizontal: 'right',
      // }}
      onClose={handlePopoverClose}
      disableRestoreFocus
    >
      <Typography sx={{ px: 2, py: 0.5 }}>{title}</Typography>
    </Popover>
  );

  // Branch
  if (children) {
    return (
      <>
        <Stack direction="row">
          <ListItem
            disableGutters
            sx={{
              display: 'block',
              py: 0,
            }}
            onMouseEnter={handlePopoverOpen}
            onMouseLeave={handlePopoverClose}
            {...other}
          >
            <Button
              endIcon={
            !open ? <ChevronRightIcon fontSize="small" /> : <ChevronDownIcon fontSize="small" />
          }
              onClick={handleToggle}
              startIcon={icon}
              sx={{
                borderRadius: '10px',
                my: '2px',
                color: `${theme.palette.text.secondary}`,
                fontWeight: 500,
                justifyContent: 'flex-start',
                pl: `${paddingLeft}px`,
                pr: '8px',
                py: '10px',
                textAlign: 'left',
                textTransform: 'none',
                width: `${collapsed ? '0px' : '100%'}`,
                '& svg': {
                  color: 'action.active',
                },
                '&:hover': {
                  background: theme.palette.mode === 'light' ? 'rgba(21, 64, 110, 0.07)' : 'rgba(255, 255, 255, 0.07)',
                },
              }}
              variant="text"
            >
              <Box sx={{ flexGrow: 1 }}>{collapsed ? '' : title}</Box>
              {info}
            </Button>
            <Collapse in={open}>{children}</Collapse>
          </ListItem>
          {collapsed ? showPopover : null}
        </Stack>
      </>
    );
  }

  // Leaf
  const isLight = theme.palette.mode === 'light';
  return (
    <ListItem
      disableGutters
      sx={{
        display: 'block',
        py: 0,
      }}
      onMouseEnter={handlePopoverOpen}
      onMouseLeave={handlePopoverClose}
    >
      <Button
        component={path && RouterLink}
        startIcon={icon}
        onClick={() => onNavigate(path)}
        sx={{
          borderRadius: '10px',
          my: '2px',
          color: active ? '#ffffff' : theme.palette.text.secondary,
          fontWeight: active ? 600 : 500,
          justifyContent: 'flex-start',
          textAlign: 'left',
          pl: `${paddingLeft}px`,
          pr: '10px',
          py: '10px',
          textTransform: 'none',
          width: '100%',
          transition: 'background .15s ease, color .15s ease, box-shadow .15s ease',
          background: active ? theme.palette.primary.main : 'transparent',
          boxShadow: active ? '0 6px 16px rgba(21, 64, 110, 0.28)' : 'none',
          '& svg': {
            color: active ? '#ffffff' : theme.palette.text.secondary,
          },
          '& svg.activeIcon': {
            color: 'success.main',
          },
          '&:hover': {
            background: active
              ? theme.palette.primary.main
              : (isLight ? 'rgba(21, 64, 110, 0.07)' : 'rgba(255, 255, 255, 0.07)'),
          },
        }}
        variant="text"
        to={path}
      >
        <Box sx={{ flexGrow: 1 }}>{collapsed ? '' : title}</Box>
        {info}
      </Button>
      {collapsed ? showPopover : null}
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
