import { Button } from '@mui/material';
import { useState } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import StyledMenu from './StyleMenu';

export default function CustomizedMenus({
  variant = 'text',
  size = 'small',
  buttonLabel,
  startIcon,
  onClick,
  menuItems
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <div>
      <Button
        aria-controls={open ? 'customized-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        variant={variant}
        disableElevation
        size={size}
        onClick={onClick}
        startIcon={startIcon}
        // endIcon={<KeyboardArrowDownIcon fontSize="large" onClick={handleClick} />}
      >
        {buttonLabel} <KeyboardArrowDownIcon fontSize="medium" onClick={handleClick} />
      </Button>
      <StyledMenu
        id="demo-customized-menu"
        MenuListProps={{
          'aria-labelledby': 'demo-customized-button',
        }}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
      >
        {menuItems}
      </StyledMenu>
    </div>
  );
}
