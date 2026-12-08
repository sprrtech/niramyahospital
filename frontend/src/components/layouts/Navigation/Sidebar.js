import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Box, Drawer, IconButton, Stack, TextField, useTheme } from '@mui/material';
import { styled } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import NavSection from './NavSection';

import { openDrawerWidth, closeDrawerWidth, navBarHeight } from './NavBar';

import useNavSections, { navSecForNonAdmin } from './SidebarConfig';
import Logo from '../../ui/Logo';
import IF from '../../ui/IF';
import { useEffect, useState } from 'react';
import { blurEffectProps } from '../../Cards/Effects/blurEffect';
import useAuth from '../../../hooks/useAuth';

const openedMixin = (theme, collapsed) => ({
  width: collapsed ? closeDrawerWidth : openDrawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
  overflowY: 'hidden',
});

const DrawerHeader = styled('div')(({ theme }) => {
  const styleProps = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    // padding: theme.spacing(0, 1),
    backgroundColor: theme.palette.background.paper,
    // - Necessary for content to be below app bar
    ...theme.mixins.toolbar,
  };

  if (theme.palette.mode === 'light') {
    styleProps.boxShadow = 'rgba(37, 74, 135, 0.13) 0px 0px 28px 0px';
  }

  return styleProps;
});

const SideBarDrawer = styled(Drawer, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open, collapsed }) => {
  const blurEffectSxProps = { ...blurEffectProps };
  if (theme.palette.mode === 'light') {
    blurEffectSxProps.backgroundColor = 'rgba(255,255,255,0.5)';
  }

  return {
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    ...(open && {
      ...openedMixin(theme),
      '& .MuiDrawer-paper': { ...openedMixin(theme, collapsed), ...blurEffectSxProps },
    }),
  };
});

export const PTPLogoLink = ({ collapsed }) => (
  <Box sx={{ padding: 0, width: '100%', background: 'linear-gradient(to right bottom, #0A68B333, #57A32733)', }}>
    <RouterLink to="/">

      <Box
        sx={{
          height: navBarHeight,
          textAlign: 'center',
          '& > img': {
            maxHeight: '100%',
            width: 'auto',
          },
        }}
        p={1}
      >
        <Logo collapsed={collapsed} />
      </Box>
    </RouterLink>
  </Box>
);

const Sidebar = (props) => {
  const { user } = useAuth();
  const { onSidebarClose, isSidebarOpen } = props;
  const { pathname } = useLocation();
  let sections = useNavSections();
  if (user?.roleID !== 1) {
    sections = navSecForNonAdmin;
  }
  const muiTheme = useTheme();

  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState([]);

  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  console.log(user);

  useEffect(() => {
    setOptions(sections);
  }, [sections, isSidebarOpen]);

  const onNavigateHandler = (path) => {
    if (!lgUp && isSidebarOpen && pathname !== path) {
      onSidebarClose();
    }
  };

  const onClickHandler = () => {
    setIsOpen(!isOpen);
    setOptions(sections);
  };

  const handleInputChange = (searchedVal) => {
    const filteredData = sections?.map((row) => ({
      ...row,
      items: row.items.filter((x) => x.title.trim().toLowerCase().includes(searchedVal.toLowerCase()))
    }));
    setOptions(filteredData);
  };

  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        borderRight: `1px solid ${muiTheme.palette.divider}`,
        padding: '0px',
        margin: '0px',
        flex: '1 1 auto',
        minHeight: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
        '&::-webkit-scrollbar': { width: '6px' },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: 'rgba(21, 64, 110, 0.28)',
          borderRadius: '3px',
        },
        '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
      }}
    >
      <Box px={1} pb={2}>
        {options.map((option) => (
          <NavSection
            collapsed={isSidebarOpen ? 0 : 1}
            key={option.title}
            pathname={pathname}
            sx={{
              '& + &': {
                mt: 3,
              },
            }}
            onNavigate={onNavigateHandler}
            {...option}
          />
        ))}
      </Box>
    </Box>
  );
  if (lgUp) {
    return (
      <SideBarDrawer
        open
        variant="permanent"
        collapsed={isSidebarOpen ? 0 : 1}
        sx={{ width: isSidebarOpen ? openDrawerWidth : closeDrawerWidth, background: 'linear-gradient(to right bottom, #0A68B333, #57A32733)', }}
      >
        <DrawerHeader sx={{ borderRight: `1px solid ${muiTheme.palette.divider}` }}>
          <PTPLogoLink collapsed={isSidebarOpen ? 0 : 1} />
        </DrawerHeader>

        <Stack alignItems="center" sx={{ borderRight: `1px solid ${muiTheme.palette.divider}` }}>
          <IF condition={isSidebarOpen && !isOpen}>
            <IconButton size="small" color="textPrimary" onClick={onClickHandler}>
              {!isOpen && <KeyboardArrowDownIcon />}
            </IconButton>
          </IF>

          <IF condition={isOpen && isSidebarOpen}>
            <TextField
              autoFocus
              autoComplete="off"
              onChange={(e) => {
                handleInputChange(e.target.value);
              }}
              variant="standard"
            // placeholder={`${t('Label_Search')}...`}
              size="small"
              fullWidth
              sx={{
                p: 0.5,
                pr: 0,
              // '& .MuiOutlinedInput-root': { borderRadius: 1 },
              }}
              InputProps={{
                endAdornment: (
                  <IconButton size="small" color="textPrimary" onClick={onClickHandler}>
                    {isOpen && <KeyboardArrowUpIcon />}
                  </IconButton>
                ),
              }}
            />
          </IF>
        </Stack>

        {content}
      </SideBarDrawer>
    );
  }

  return (
    <Drawer
      anchor="left"
      onClose={onSidebarClose}
      open={isSidebarOpen}
      PaperProps={{
        sx: {
          width: openDrawerWidth,
          background: 'linear-gradient(to right bottom, #0A68B333, #57A32733)',
        },
      }}
      variant="temporary"
    >
      <DrawerHeader sx={{ padding: 0 }}>
        <PTPLogoLink />
      </DrawerHeader>
      {content}
    </Drawer>
  );
};
export default Sidebar;
