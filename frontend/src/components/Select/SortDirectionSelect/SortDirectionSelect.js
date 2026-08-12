import { Button } from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { useTranslation } from 'react-i18next';
import { SortDirection } from '../../../utils/constants';

const sortDirection = {
  Asc: SortDirection.Asc, // 'Asc',
  Descending: SortDirection.Desc // 'Descending',
};

export const SortDirectionSelect = ({ value, onChange, ...others }) => {
  const { t } = useTranslation();
  const onClickHandler = () => {
    onChange({
      target: {
        value:
          value === sortDirection.Asc
            ? sortDirection.Descending
            : sortDirection.Asc,
      },
    });
  };

  return (
    <Button
      aria-label="more"
      id="long-button"
      aria-haspopup="true"
      variant="text"
      onClick={onClickHandler}
      endIcon={
        value === sortDirection.Descending ? (
          <ArrowDownwardIcon fontSize="small" color="primary" />
        ) : (
          <ArrowUpwardIcon fontSize="small" color="primary" />
        )
      }
      {...others}
    >
      <div style={{ width: 70 }}>{t(`Label_${value}`)}</div>
    </Button>
  );
};
