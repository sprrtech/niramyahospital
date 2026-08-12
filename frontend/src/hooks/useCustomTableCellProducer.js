import { useCallback } from 'react';
import { Box, IconButton, TableCell, CircularProgress } from '@mui/material';
import GridLoadingButton, { variants } from '../components/Buttons/GridLoadingButton';
import { isEqual } from 'lodash';

const TableCellContent = ({ rowItem, handler, icon, selectedItem, rowComparer, btnRef }) => {
  let isRowMatched = false;
  if (rowComparer) {
    isRowMatched = rowComparer(rowItem, selectedItem);
  } else {
    isRowMatched = isEqual(rowItem, selectedItem);
  }

  return (
    <IconButton ref={btnRef} size="small" onClick={handler(rowItem)} color="default">
      {isRowMatched ? <CircularProgress size={14} /> : icon}
    </IconButton>
  );
};

const useCustomTableCellProducer = (
  cellMetadata = [],
  favoriteItemsSet,
  moduleName,
  idColName,
  nameColumn,
  removeFavoriteHandler,
  addFavoriteHandler,
  favoritingStatusIDs
) => {
  const customTableCellProducer = useCallback(
    (col, rowItem) => {
      if (col?.ColField === 'Action') {
        return (
          <TableCell sx={{ whiteSpace: 'nowrap' }}>
            {cellMetadata.map((_cell, i) => {
              const cellKey = `Action-cell-${i}`;
              if (typeof _cell?.icon === 'string' && _cell?.icon === 'favorite') {
                const isFavorite = rowItem[idColName] ? favoriteItemsSet.has(`${moduleName}_${rowItem[idColName].toString()}`) : false;
                const isChangingFavorite = rowItem[idColName] ? !!favoritingStatusIDs[rowItem[idColName].toString()] : false;
                return (
                  <Box key={cellKey} sx={{ display: 'inline-flex' }}>
                    {isFavorite && (
                    <GridLoadingButton
                      variant={variants.Favorite}
                      // title={t('Tooltip_Unfavorite')}
                      onClick={() => removeFavoriteHandler(`${rowItem[idColName]}`)}
                    />
                    )}

                    {!isFavorite && (
                    <GridLoadingButton
                      variant={variants.UnFavorite}
                      // title={t('Tooltip_Favorite')}
                      isLoading={isChangingFavorite}
                      onClick={() => addFavoriteHandler(`${rowItem[idColName]}`, rowItem[nameColumn])}
                    />
                    )}
                  </Box>
                );
              }
              if (_cell.generateIconComponent) {
                return _cell.generateIconComponent(rowItem);
              }
              return (
                <TableCellContent
                  key={cellKey} rowItem={rowItem} icon={_cell.icon}
                  handler={_cell.handler}
                  selectedItem={_cell.selectedItem}
                  rowComparer={_cell.rowComparer}
                  btnRef={_cell?.ref || null}
                />
              );
            })}
          </TableCell>
        );
      }

      return null;
    },
    [addFavoriteHandler, cellMetadata, favoriteItemsSet, favoritingStatusIDs, idColName, moduleName, nameColumn, removeFavoriteHandler]
  );

  return { customTableCellProducer };
};

export default useCustomTableCellProducer;
