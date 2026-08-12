import { useCallback, useState, useEffect } from 'react';
import commonApi from '../services/api/CommonApi';
import useAuth from './useAuth';

const combineApplyingColumns = ({ availableColumns, userSettingColumns }) => {
  if (!Array.isArray(availableColumns)) {
    return [];
  }

  const userSettingListObject = userSettingColumns || {};
  return availableColumns
    .map((col) => {
      const clonedCol = { ...col };
      const userSettingObj = userSettingListObject[clonedCol.ColName.toLocaleLowerCase()];
      if (!userSettingObj) {
        return clonedCol;
      }

      clonedCol.Visible = userSettingObj.Visible;
      clonedCol.Sequence = userSettingObj.Sequence;
      return clonedCol;
    })
    .sort((col1, col2) => col1.Sequence - col2.Sequence);
};

const useLoadCollumnConfig = (objectType) => {
  const [sortableColumns, setSortableColumns] = useState([]);
  const [availableColumns, setAvailableColumns] = useState([]);
  const [visibleColumns, setVisibleColumns] = useState([]);
  const [userSettingColumns, setUserSettingColumns] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const [combinedApplyingColumns, setCombinedApplyingColumns] = useState([]);

  const { username, assignedDivisions } = useAuth();

  const getColumnSettingsHandler = useCallback(async () => {
    try {
      setIsLoading(true);

      let objectConfigParams = [];
      if (Array.isArray(assignedDivisions) && assignedDivisions.length > 0) {
        objectConfigParams = assignedDivisions.map((divisionId) => ({
          Type: objectType,
          Belong: 'Division',
          ID: divisionId,
        }));
      }

      if (username) {
        objectConfigParams.push({
          Type: objectType,
          Belong: 'User',
          ID: username,
        });
      }
      const objectConfigurations =
        await commonApi.getObjectConfigurationsByMultiTypeAndBelongsToRecordids(objectConfigParams);

      const availableColsObj = {};
      const userSettingCols = {};
      if (Array.isArray(objectConfigurations)) {
        objectConfigurations
          .filter((item) => item.BelongsTo === 'Division')
          .forEach(({ Config }) => {
            const gridColSettings = JSON.parse(Config);
            if (!Array.isArray(gridColSettings) || gridColSettings.length === 0) {
              return;
            }

            gridColSettings.forEach((col) => {
              if (!col.ColField || availableColsObj[`${col.ColField.toLocaleLowerCase()}`]) {
                return;
              }

              availableColsObj[`${col.ColField.toLocaleLowerCase()}`] = col;
            });
          });

        objectConfigurations
          .filter((item) => item.BelongsTo === 'User')
          .forEach(({ Config }) => {
            const gridColSettings = JSON.parse(Config);
            if (!Array.isArray(gridColSettings) || gridColSettings.length === 0) {
              return;
            }

            gridColSettings.forEach((col, index) => {
              col.Sequence = index;
              userSettingCols[`${col.FieldName.toLocaleLowerCase()}`] = col;
            });
          });
      }

      const avaiableCols = Object.values(availableColsObj);

      const visibleCols = avaiableCols
        .map((col) => {
          const clonedCol = { ...col };
          const userSettingObj = userSettingCols[clonedCol.ColName.toLocaleLowerCase()];
          if (!userSettingObj) {
            return clonedCol;
          }

          clonedCol.Visible = userSettingObj.Visible;
          clonedCol.Sequence = userSettingObj.Sequence;
          return clonedCol;
        })
        .filter((x) => x.Visible)
        .sort((col1, col2) => col1.Sequence - col2.Sequence);

      // Sortable Columns
      const _sortColumns = avaiableCols.filter((col) => col.Orderable);
      // avaiableCols
      //   .filter((col) => col.Orderable)
      //   .forEach((col) => {
      //     _sortColumns.push({
      //       ...col,
      //       sortBy: col.ColName,
      //       Caption: `${col.Caption} (Asc)`,
      //     });
      //     _sortColumns.push({
      //       ...col,
      //       sortBy: col.ColName + "Descending",
      //       Caption: `${col.Caption} (Desc)`,
      //     });
      //   });

      setCombinedApplyingColumns(
        combineApplyingColumns({
          availableColumns: avaiableCols,
          userSettingColumns: userSettingCols,
        })
      );

      setAvailableColumns(avaiableCols);
      setUserSettingColumns(userSettingCols);
      setVisibleColumns(visibleCols);
      setSortableColumns(_sortColumns);

      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
    }
  }, [assignedDivisions, username, objectType]);

  useEffect(() => {
    getColumnSettingsHandler();
  }, [getColumnSettingsHandler]);

  const onUpdateApplyingColumns = (userApplyingConfigColumns = []) => {
    setCombinedApplyingColumns(userApplyingConfigColumns);
    setVisibleColumns(
      userApplyingConfigColumns
        .filter((col) => col.Visible)
        .sort((col1, col2) => col1.Sequence - col2.Sequence)
    );
  };

  return {
    availableColumns,
    userSettingColumns,
    visibleColumns,
    isLoading,
    sortableColumns,
    combinedApplyingColumns,
    onUpdateApplyingColumns,
  };
};

export default useLoadCollumnConfig;
