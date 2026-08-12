import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { IconButton, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import ModeEditIcon from '@mui/icons-material/ModeEdit';

import { StyledHoverTableRow } from '../../../../components/ui/StyledTable';

const UserTable = (props) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const onEditHandler = (userID) => {
    navigate(`/admin/users/${userID}/edit`);
  };

  const { userTableList = [], visibleColumns, isLoading, rowPerPage = 10, dense = true } = props;

  const tableHead = (
    <TableHead>
      <TableRow>
        {visibleColumns.map((col) => (
          <TableCell key={`userCol-${col.ColField}`} sx={{ whiteSpace: 'nowrap' }}>
            {col.Caption}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );

  let tableRowsContent = (
    <>
      {Array.from(Array(rowPerPage).keys()).map((item) => (
        <TableRow hover key={`userRow-${item}`}>
          <TableCell colSpan={visibleColumns.length}>
            <Skeleton animation="wave" sx={{ height: '22px', borderRadius: '4px' }} />
          </TableCell>
        </TableRow>
      ))}
    </>
  );

  if (!isLoading) {
    if (userTableList.length === 0) {
      tableRowsContent = (
        <TableRow>
          <TableCell sx={{ textAlign: 'center' }} colSpan={visibleColumns.length}>
            <Typography variant="subtitle1">{t('Table_NoUserfound')}</Typography>
          </TableCell>
        </TableRow>
      );
    } else {
      tableRowsContent = (
        <>
          {userTableList.map((item) => {
            const { UserID } = item;

            return (
              <StyledHoverTableRow key={`userRow-${UserID}`}>
                {visibleColumns.map((col) => {
                  if (col.ColField === 'Action') {
                    return (
                      <TableCell key={`userRow-${UserID}-${col.ColField}`}>
                        <IconButton size="small" onClick={() => onEditHandler(UserID)} color="primary">
                          <ModeEditIcon />
                        </IconButton>
                      </TableCell>
                    );
                  }

                  return (
                    <TableCell key={`userRow-${UserID}-${col.ColField}`} sx={{ whiteSpace: 'nowrap' }}>
                      {`${item[col.ColField] || ''}`}
                    </TableCell>
                  );
                })}
              </StyledHoverTableRow>
            );
          })}
        </>
      );
    }
  }

  return (
    <>
      <Table sx={{ minWidth: 750 }} size={dense ? 'small' : 'medium'}>
        {tableHead}
        <TableBody>{tableRowsContent}</TableBody>
      </Table>
    </>
  );
};

export default UserTable;
