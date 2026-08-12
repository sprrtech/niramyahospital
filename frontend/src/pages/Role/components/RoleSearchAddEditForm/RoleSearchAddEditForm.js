import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  TextField,
  Grid,
  FormGroup,
  FormControlLabel,
  Switch,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Formik } from 'formik';
import * as Yup from 'yup';
import RoleApi from '../../../../services/api/RoleApi';
import useAuth from '../../../../hooks/useAuth';
import DetailPageLayout from '../../../../components/layouts/DetailPageLayout/DetailPageLayout';
import LoadingItemsIndicator from '../../../../components/LoadingItemsIndicator/LoadingItemsIndicator';
import FunctionalityTabs from '../FunctionalityTabs/FunctionalityTabs';
import { PermissionRights } from '../../../../components/Guards/PermissionGuard/PermissionGuard';

const RoleAddEditForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { userId } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [dataObject, setDataObject] = useState(null);
  const [functionalities, setFunctionalities] = useState([]);
  const [customFunctions, setCustomFunctions] = useState([]);

  useEffect(() => {
    if (id) {
      setEditMode(true);
    }
  }, [id]);

  const breadcrumbsLinks = useMemo(
    () => (!editMode
      ? [
        { to: '/', text: t('Breadcrumb_Home') },
        { to: '/roles', text: t('Breadcrumb_Role') },
        { text: t('Text_AddRole') },
      ]
      : [
        { to: '/', text: t('Breadcrumb_Home') },
        { to: '/roles', text: t('Breadcrumb_Role') },
        { text: t('Text_EditRole') },
      ]),
    [editMode, t]
  );

  // Load data for existing record
  const addEditOnLoad = useCallback(async (abortController) => {
    if (id) {
      try {
        const functionalityArr = await RoleApi.getRoleFunctionality(abortController);
        const customFunctionalityArr = await RoleApi.getRoleCustomFunctionality(abortController);
        const roleObj = await RoleApi.getRoleByRoleId({ roleID: id }, abortController);

        if (!roleObj.Functionalities) {
          roleObj.Functionalities = [];
        }

        if (!roleObj.CustomFunctions) {
          roleObj.CustomFunctions = [];
        }

        if (roleObj) {
          functionalityArr.forEach(({ FunctionalityID, FunctionalityName, EnableSearch, EnableAdd,
            EnableEdit, EnableExport, EnableDelete, EnableApprove }) => {
            const foundItem = roleObj.Functionalities.find(
              (x) => x.FunctionalityID === FunctionalityID
            );
            if (!foundItem) {
              roleObj.Functionalities.push({
                FunctionalityID,
                FunctionalityName,
                Options: [],
                EnableAdd,
                EnableEdit,
                EnableExport,
                EnableDelete,
                EnableSearch,
                EnableApprove,
              });
            } else {
              foundItem.FunctionalityName = FunctionalityName;
              foundItem.EnableAdd = EnableAdd;
              foundItem.EnableEdit = EnableEdit;
              foundItem.EnableExport = EnableExport;
              foundItem.EnableDelete = EnableDelete;
              foundItem.EnableSearch = EnableSearch;
              foundItem.EnableApprove = EnableApprove;
            }
          });

          customFunctionalityArr.forEach(({ CustomFunctionID, CustomFunctionName, EnableSearch, EnableAdd, EnableEdit, EnableDelete, EnableApprove, EnableExport }) => {
            const foundItem = roleObj.CustomFunctions.find(
              (x) => x.CustomFunctionID === CustomFunctionID
            );
            if (!foundItem) {
              roleObj.CustomFunctions.push({
                CustomFunctionID,
                CustomFunctionName,
                IsSelected: false,
              });
            } else {
              foundItem.CustomFunctionName = CustomFunctionName;
              foundItem.IsSelected = true;
              foundItem.EnableAdd = EnableAdd;
              foundItem.EnableEdit = EnableEdit;
              foundItem.EnableExport = EnableExport;
              foundItem.EnableDelete = EnableDelete;
              foundItem.EnableSearch = EnableSearch;
              foundItem.EnableApprove = EnableApprove;
            }
          });

          roleObj.Functionalities.sort((a, b) => a.FunctionalityName.localeCompare(b.FunctionalityName));
          roleObj.CustomFunctions = roleObj.CustomFunctions.filter((x) => x.CustomFunctionName).sort((a, b) => a.CustomFunctionName.localeCompare(b.CustomFunctionName));

          setIsLoading(false);
          setDataObject(roleObj);
          setFunctionalities(roleObj.Functionalities);
          setCustomFunctions(roleObj.CustomFunctions);
        }
      } catch (error) {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    } else {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const abortController = new AbortController();
    addEditOnLoad(abortController);
    return () => abortController.abort();
  }, [addEditOnLoad]);

  const onSubmitAddHandler = async (values, { setErrors, setStatus, setSubmitting }) => {
    try {
      // console.log(JSON.stringify(values, null, 2));
      const { roleName, description, active } = values;
      if (editMode) {
        const savingObject = {
          ...dataObject,
          Active: active,
          RoleName: roleName,
          Description: description,
          LastUpdatedOn: new Date().toISOString(),
          LastUpdatedBy: `${userId}`,
        };

        savingObject.Functionalities = savingObject.Functionalities.filter(
          ({ Options }) => Array.isArray(Options) && Options.length > 0
        );

        savingObject.CustomFunctions = savingObject.CustomFunctions.filter(
          ({ IsSelected }) => IsSelected
        );

        await RoleApi.updateRole(savingObject);
        toast.success(t('Toast_UpdatedSuccessfully'));
        // Navigate to edit screen
      } else {
        // Do API call depending editMode

        const insertingData = {
          roleName,
          description,
          active,
          createdOn: new Date().toISOString(),
          createdBy: `${userId}`,
        };

        const newRoleId = await RoleApi.createRole(insertingData);
        toast.success(t('Toast_UpdatedSuccessfully'));
        // Navigate to edit screen
        navigate(`/roles/${newRoleId}/edit`);
      }

      // resetForm();
      setStatus({ success: true });
      setSubmitting(false);
    } catch (err) {
      console.error(err);
      setStatus({ success: false });
      setErrors({ submit: err.message });
      setSubmitting(false);
      toast.error(t('Toast_UpdateFailed'));
    }
  };

  const handleCustomFunctionChange = ({ customFunctionID, checked }) => {
    const customFunctionArr = customFunctions.slice();
    const objIndex = customFunctionArr.findIndex(
      (x) => x.CustomFunctionID === customFunctionID
    );
    const objAtIndex = customFunctionArr[objIndex];
    objAtIndex.IsSelected = checked;
    customFunctionArr.splice(objIndex, 1, objAtIndex);
    setCustomFunctions(customFunctionArr);
  };

  const updateCheckbox = ({ propName, propFuncID, checked }) => {
    const functionalityArr = functionalities.slice();
    const objIndex = functionalityArr.findIndex((m) => m.FunctionalityID === propFuncID);
    const objAtIndex = functionalityArr[objIndex];
    if (objAtIndex && checked === false) {
      objAtIndex.Options = objAtIndex.Options.filter((item) => item !== propName);
    }
    if (objAtIndex && checked === true) {
      objAtIndex.Options.push(propName);
    }
    functionalityArr.splice(objIndex, 1, objAtIndex);
    setFunctionalities(functionalityArr);
  };

  const updateAllCheckbox = ({ propName, checked }) => {
    const temp = functionalities.slice();
    temp.forEach((x) => {
      if (checked) {
        if (propName === PermissionRights.Search) {
          x.Options.push(propName);
        } else if (propName === PermissionRights.Add) {
          x.Options.push(propName);
        } else if (propName === PermissionRights.Edit) {
          x.Options.push(propName);
        } else if (propName === PermissionRights.Export) {
          x.Options.push(propName);
        } else if (propName === PermissionRights.Delete) {
          x.Options.push(propName);
        }
      } else {
        x.Options = x.Options.filter((item) => item !== propName);
      }
    });
    setFunctionalities(temp);
  };

  const updateRowCheckbox = ({ propFuncID, checked }) => {
    const temp = functionalities.slice();
    const objIndex = temp.findIndex((m) => m.FunctionalityID === propFuncID);
    const objAtIndex = temp[objIndex];
    if (checked) {
      objAtIndex.Options.push(
        PermissionRights.Search,
        PermissionRights.Add,
        PermissionRights.Edit,
        PermissionRights.Export,
        PermissionRights.Delete
      );
    } else {
      objAtIndex.Options = [];
    }
    temp.splice(objIndex, 1, objAtIndex);
    setFunctionalities(temp);
  };

  let formBody = null;
  let tabBody = null;
  let formTabBody = null;
  if (isLoading && !editMode) {
    formTabBody = (
      <>
        <Card sx={{ mt: 2 }}>
          <LoadingItemsIndicator count={3} />
        </Card>
      </>
    );
  }
  if (isLoading && editMode) {
    formTabBody = (
      <>
        <Card sx={{ mt: 2 }}>
          <LoadingItemsIndicator count={3} />
        </Card>
        <Card sx={{ mt: 2 }}>
          <LoadingItemsIndicator count={4} />
        </Card>
      </>
    );
  }

  if (!isLoading) {
    formBody = (
      <>
        <Formik
          initialValues={{
            roleName: dataObject?.RoleName ?? '',
            description: dataObject?.Description ?? '',
            active: dataObject?.Active ?? false,
          }}
          enableReinitialize
          validationSchema={Yup.object().shape({
            roleName: Yup.string()
              .max(100, t('Error_MaxLengthIs100'))
              .required(t('Error_RoleIsRequired')),
            description: Yup.string()
              .max(100, t('Error_MaxLengthIs100'))
              .required(t('Error_DescriptionRequired')),
          })}
          onSubmit={onSubmitAddHandler}
        >
          {({ errors, handleBlur, handleChange, handleSubmit, touched, values, isSubmitting }) => (
            <form onSubmit={handleSubmit}>
              <Box>
                <Button
                  color="primary"
                  size="small"
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={isSubmitting}
                >
                  {t('Btn_Save')}
                </Button>
              </Box>
              <Box sx={{ mt: 3 }}>
                <Card>
                  <Grid container spacing={2} padding={2}>
                    <Grid item xs={12} sm={6} md={4} lg={3}>
                      <TextField
                        label={`${t('Label_RoleName')}*`}
                        fullWidth
                        variant="outlined"
                        size="small"
                        name="roleName"
                        onBlur={handleBlur}
                        value={values.roleName}
                        onChange={handleChange}
                        error={Boolean(touched.roleName && errors.roleName)}
                        helperText={touched.roleName && errors.roleName}
                        // disabled={editMode}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4} lg={3}>
                      <TextField
                        fullWidth
                        label={`${t('Label_Description')}*`}
                        variant="outlined"
                        size="small"
                        name="description"
                        value={values.description}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={Boolean(touched.description && errors.description)}
                        helperText={touched.description && errors.description}
                      />
                    </Grid>
                    <Grid pt={3} px={3}>
                      <FormGroup>
                        <FormControlLabel
                          control={<Switch size="small" />}
                          label={t('Label_Active')}
                          name="active"
                          checked={values.active}
                          onBlur={handleBlur}
                          onChange={handleChange}
                        />
                      </FormGroup>
                    </Grid>
                  </Grid>
                </Card>
              </Box>
            </form>
          )}
        </Formik>
      </>
    );
  }

  if (!isLoading && editMode) {
    tabBody = (
      <FunctionalityTabs
        isEditMode={editMode}
        isLoading={isLoading}
        sx={{ mt: 3 }}
        onUpdateCheckbox={updateCheckbox}
        onUpdateAllCheckbox={updateAllCheckbox}
        onUpdateRowCheckbox={updateRowCheckbox}
        onCustomFunctionChange={handleCustomFunctionChange}
        functionalities={functionalities}
        customFunctions={customFunctions}
      />
    );
  }

  if (!isLoading && editMode) {
    formTabBody = (
      <>
        {formBody}
        {tabBody}
      </>
    );
  } else if (!isLoading && !editMode) {
    formTabBody = <>{formBody}</>;
  }

  return (
    <DetailPageLayout
      title={!editMode ? t('Header_AddRole') : t('Header_EditRole')}
      headerText={!editMode ? t('Header_AddRole') : t('Header_EditRole')}
      breadcrumbsLinks={breadcrumbsLinks}
      BodyComponent={formTabBody}
    />
  );
};

export default RoleAddEditForm;
