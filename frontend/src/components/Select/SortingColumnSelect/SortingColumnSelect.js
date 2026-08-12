import { Button, Menu, MenuItem } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useId, useState } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { Check } from '@mui/icons-material';
import IF from '../../ui/IF';
import Sort from '@mui/icons-material/Sort';

const SortingColumnSelect = ({
  selectedCol,
  onChange,
  sortColumnList,
  ...others
}) => {
  const { t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState(false);
  const open = Boolean(anchorEl);

  const uniqueId = useId();

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const onClickHandler = (value) => {
    onChange({
      target: {
        value,
      },
    });
  };

  return (
    <div {...others} style={{ marginRight: 5 }}>
      <Button
        aria-label="more"
        id="long-button"
        aria-controls={open ? 'long-menu' : undefined}
        aria-expanded={open ? 'true' : undefined}
        aria-haspopup="true"
        variant="text"
        onClick={handleClick}
        startIcon={<Sort fontSize="small" color="primary" sx={{ mr: -0.5 }} />}
        endIcon={
          open ? (
            <ExpandLessIcon fontSize="small" color="primary" sx={{ ml: -0.5 }} />
          ) : (
            <ExpandMoreIcon fontSize="small" color="primary" sx={{ ml: -0.5 }} />
          )
        }
      >
        {selectedCol}
      </Button>
      <Menu
        id={`${uniqueId}-Menu`}
        MenuListProps={{
          'aria-labelledby': 'long-button',
        }}
        anchorEl={anchorEl}
        open={open}
        onClick={handleClose}
        variant="menu"
      >
        {sortColumnList.map(({ value }) => (
          <MenuItem
            key={`${uniqueId}-MenuItem-${value}`}
            onClick={() => onClickHandler(value)}
          >
            {t(`Column_${value}`, t(value))}
            <IF condition={value === selectedCol}>
              <Check fontSize="small" color="primary" sx={{ ml: 1 }} />
            </IF>
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
};

export default SortingColumnSelect;
