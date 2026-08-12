import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AppSettingApi from '../services/api/AppSettingApi';
import { globalDataActions } from '../store/slices/globalData-slice';
import useAuth from './useAuth';

const combineConfigID = (type, belongTo, recordId) => `${type}_${belongTo}_${recordId}`.toLowerCase();

// objectConfigParams like:
/* [
  { Type: "", Belong: "", ID: "" }
]
*/

export function mergeFilterItemConfig(objectConfigurations) {
  const availableColsObj = {};
  const userSettingCols = {};

  if (Array.isArray(objectConfigurations)) {
    objectConfigurations
      .filter((item) => item.BelongsTo === '*')
      .forEach(({ Config }) => {
        const gridColSettings = JSON.parse(Config);

        if (!Array.isArray(gridColSettings) || gridColSettings.length === 0) {
          return;
        }

        gridColSettings.forEach((col) => {
          if (
            !col.Field
        || availableColsObj[`${col.Field.toLocaleLowerCase()}`]
          ) {
            return;
          }

          availableColsObj[`${col.Field.toLocaleLowerCase()}`] = col;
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
          col.Order = index;
          userSettingCols[`${col.Field?.toLocaleLowerCase()}`] = col;
        });
      });
  }

  const avaiableCols = Object.values(availableColsObj);

  const userSettingListObject = userSettingCols || {};

  const sortedMergeItems = avaiableCols
    .map((col) => {
      const clonedCol = structuredClone(col);
      const userSettingObj = userSettingListObject[clonedCol.Field.toLocaleLowerCase()];

      if (!userSettingObj) {
        return clonedCol;
      }

      clonedCol.Visible = userSettingObj.Visible;
      clonedCol.Order = userSettingObj.Order;

      return clonedCol;
    })
    .sort((col1, col2) => col1.Order - col2.Order);

  return {
    availableFields: sortedMergeItems,
  };
}

export function useObjectConfigLoader(objectConfigParams) {
  const dispatch = useDispatch();

  const objectConfigsById = useSelector(
    (state) => state.globalData.objectConfigsById
  );

  const [isLoading, setIsLoading] = useState(false);

  let isCachedAll = true;
  let objectConfigs = [];
  if (Array.isArray(objectConfigParams)) {
    objectConfigParams.forEach(({ Type, Belong, ID }) => {
      const objectConfigCombineId = combineConfigID(Type, Belong, ID);

      const cachedConfigs = objectConfigsById[objectConfigCombineId];

      if (cachedConfigs) {
        objectConfigs = objectConfigs.concat(cachedConfigs);
      } else {
        isCachedAll = false;
      }
    });
  }

  useEffect(() => {
    if (isCachedAll || objectConfigParams.length < 1) {
      return undefined;
    }

    const abortController = new AbortController();

    if (!isCachedAll) {
      (async () => {
        setIsLoading(true);
        try {
          const objectConfigurations = await AppSettingApi.getObjectConfigurationsByMultiTypeAndBelongsToRecordids(
            objectConfigParams,
            abortController
          );

          // Update store
          const updatedConfigs = [];
          objectConfigParams.forEach(({ Type, Belong, ID }) => {
            const combineId = combineConfigID(Type, Belong, ID);
            const matchConfigs = objectConfigurations.filter((config) => {
              const { ObjectType, BelongsTo, RecordID } = config;
              return (
                combineId === combineConfigID(ObjectType, BelongsTo, RecordID)
              );
            });

            updatedConfigs.push({
              id: combineId,
              ObjectConfigs: matchConfigs,
            });
          });

          dispatch(globalDataActions.updateObjectConifgs(updatedConfigs));
        } catch (error) {
          console.log(error);
        }
      })();
    }

    return () => {
      setIsLoading(false);
      abortController.abort();
    };
  }, [dispatch, isCachedAll, objectConfigsById, objectConfigParams]);

  return { isLoading, objectConfigs };
}

export function useConfigLoadingParamBuilder(FilterSettingObjectType) {
  const { userId } = useAuth();

  const configLoadingParam = useMemo(() => {
    const configParams = [{
      Type: FilterSettingObjectType,
      Belong: '*',
      ID: '*',
    }];

    configParams.push({
      Type: FilterSettingObjectType,
      Belong: 'User',
      ID: `${userId}`,
    });

    return configParams;
  }, [FilterSettingObjectType, userId]);

  return configLoadingParam;
}

export function useObjectConfigUpdater() {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const updateObjectConfigurationLocally = useCallback(
    (objectConfiguration) => {
      const objectConfigurationObj = {
        ObjectType: objectConfiguration.objectType,
        BelongsTo: objectConfiguration.belongsTo,
        RecordID: objectConfiguration.recordID,
        Config: JSON.stringify(objectConfiguration.fields),
      };

      const { ObjectType, BelongsTo, RecordID } = objectConfigurationObj;
      const objectConfigCombineId = combineConfigID(
        ObjectType,
        BelongsTo,
        RecordID
      );

      dispatch(
        globalDataActions.updateObjectConifgs([
          {
            id: objectConfigCombineId,
            ObjectConfigs: [objectConfigurationObj],
          },
        ])
      );
    },
    [dispatch]
  );

  const updateObjectConfiguration = useCallback(
    async (objectConfiguration) => {
      try {
        setIsLoading(true);

        await AppSettingApi.insertOrUpdateObjectConfiguration(objectConfiguration);

        const objectConfigurationObj = {
          ObjectType: objectConfiguration.objectType,
          BelongsTo: objectConfiguration.belongsTo,
          RecordID: objectConfiguration.recordID,
          Config: JSON.stringify(objectConfiguration.fields),
        };

        const { ObjectType, BelongsTo, RecordID } = objectConfigurationObj;
        const objectConfigCombineId = combineConfigID(
          ObjectType,
          BelongsTo,
          RecordID
        );

        dispatch(
          globalDataActions.updateObjectConifgs([
            {
              id: objectConfigCombineId,
              ObjectConfigs: [objectConfigurationObj],
            },
          ])
        );

        setIsLoading(false);
        return true;
      } catch (error) {
        setIsLoading(false);

        return false;
      }
    },
    [dispatch]
  );

  return { isLoading, updateObjectConfiguration, updateObjectConfigurationLocally };
}
