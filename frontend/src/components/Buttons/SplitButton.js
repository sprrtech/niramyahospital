import React, { useState, useRef } from 'react';
import {
  Button,
  ButtonGroup,
  Popover,
  MenuItem,
  MenuList,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

const SplitButton = (props) => {
  const { label, onClick, onSelect, options, ...other } = props;

  const anchorRef = useRef(null);
  const [openMenu, setOpenMenu] = useState(false);

  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };

  const handleMenuItemClick = (event, index) => {
    if (onSelect) {
      onSelect(options[index]?.value);
    }

    setOpenMenu(false);
  };

  const handleToggle = () => {
    setOpenMenu((prevOpen) => !prevOpen);
  };

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }

    setOpenMenu(false);
  };

  return (
    <>
      <ButtonGroup
        size="small"
        variant="text"
        ref={anchorRef}
        aria-label="split button"
        disableElevation
        sx={{
          '& button': {
            borderRight: '0!important',
            marginRight: 0
          },
        }}
      >
        <Button onClick={handleClick} {...other}>
          {label}
        </Button>
        <Button size="small" onClick={handleToggle} sx={{ ml: -0.75 }}>
          <KeyboardArrowDownIcon fontSize="small" />
        </Button>
      </ButtonGroup>
      <Popover
        open={openMenu}
        anchorEl={anchorRef.current}
        anchorOrigin={{
          horizontal: 'left',
          vertical: 'bottom',
        }}
        keepMounted
        onClose={handleClose}
        role={undefined}
        PaperProps={{
          sx: { width: 140 },
        }}
      >
        <MenuList autoFocusItem>
          {options.map((option, index) => (
            <MenuItem
              key={option.value}
              onClick={(event) => handleMenuItemClick(event, index)}
            >
              {option.content}
            </MenuItem>
          ))}
        </MenuList>
      </Popover>
    </>
  );
};

export default SplitButton;
