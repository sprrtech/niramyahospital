import * as Yup from 'yup';
import { Formik } from 'formik';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { LoadingButton } from '@mui/lab';
import { Card, Grid } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import UserDetailsForm from '../UserDetailsForm/UserDetailsForm';
import UserRoleAndAccessForm from '../UserRoleAndAccessForm/UserRoleAndAccessForm';
import DetailPageLayout from '../../../../components/layouts/DetailPageLayout/DetailPageLayout';
import UserApi, { createUserPost } from '../../../../services/api/UserApi';
import { useNavigate, useParams } from 'react-router-dom';
import LoadingItemsIndicator from '../../../../components/LoadingItemsIndicator/LoadingItemsIndicator';
import {
  PermissionCodes,
} from '../../../../components/Guards/PermissionGuard/PermissionGuard';
import IF from '../../../../components/ui/IF';
import usePermissionCheck from '../../../../hooks/usePermissionCheck';

const initialDataObject = {
  FirstName: '',
  LastName: '',
  Email: '',
  Phone: '',
  Timezone: null,
  DateFormat: 'dd/MM/yyyy',
  DateTimeFormat: 'dd/MM/yyyy HH:mm',
  Active: true,
  Signature: '',

  Roles: [],
  Countries: [],
  Regions: [],
  BusinessLines: [],
  Locations: [],
};

const UserAddEditForm = () => {
  const { t } = useTranslation();
  const { userId } = useParams();
  const navigate = useNavigate();

  const [dataObject, setDataObject] = useState(initialDataObject);
  const [isLoading, setIsLoading] = useState(true);
  const isEditMode = !!userId;

  const { canAdd, canEdit } = usePermissionCheck(PermissionCodes.User);
  const allowToSave = useMemo(() => (isEditMode ? canEdit : canAdd), [canAdd, canEdit, isEditMode]);

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { to: '/users', text: t('Breadcrumb_UserManagement') },
      { text: isEditMode ? t('Header_EditUser') : t('Header_AddUser') },
    ],
    [isEditMode, t]
  );

  const loadUserInfoHandler = useCallback(async (abortController) => {
    if (userId) {
      try {
        const { User, UserRoles, UserObjects, Contacts } = await UserApi.getUserByUserId({ userId }, abortController);

        const userDataObject = {
          ...User,
          Timezone: User.Timezone
            ? { id: User.Timezone, text: User.Timezone }
            : null,
          Roles: UserRoles?.map((x) => ({
            id: x.RoleID,
            text: x.RoleName,
          })),
          BusinessLines: [],
          Countries: [],
          Regions: [],
          Locations: [],
        };

        if (Array.isArray(UserObjects)) {
          UserObjects.forEach(({ ObjectType, ObjectData }) => {
            if (!ObjectData || !ObjectType) {
              return;
            }

            try {
              const dataCollection = JSON.parse(ObjectData);

              if (
                ObjectType.toLocaleLowerCase()
                  === 'Country'.toLocaleLowerCase()
              ) {
                userDataObject.Countries = dataCollection?.map(
                  ({ ID, Text }) => ({ ID, Text, id: ID, text: Text })
                );
              }

              if (
                ObjectType.toLocaleLowerCase()
                  === 'Region'.toLocaleLowerCase()
              ) {
                userDataObject.Regions = dataCollection?.map(
                  ({ ID, Text }) => ({ ID, Text, id: ID, text: Text })
                );
              }

              if (
                ObjectType.toLocaleLowerCase()
                  === 'Location'.toLocaleLowerCase()
              ) {
                userDataObject.Locations = dataCollection?.map(
                  ({ ID, Text }) => ({ ID, Text, id: +ID, text: Text })
                );
              }

              if (
                ObjectType.toLocaleLowerCase()
                  === 'BusinessLine'.toLocaleLowerCase()
              ) {
                userDataObject.BusinessLines = dataCollection?.map(
                  ({ ID, Text }) => ({ ID, Text, id: ID, text: Text })
                );
              }
            } catch (error) {
              console.log(error);
            }
          });
        }

        if (Array.isArray(Contacts)) {
          userDataObject.Phone = Contacts.filter((x) => x.Phone)[0]?.Phone ?? '';
        }

        setDataObject(userDataObject);
        setIsLoading(false);
      } catch (error) {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    } else setIsLoading(false);
  }, [userId]);

  useEffect(() => {
    const abortController = new AbortController();
    loadUserInfoHandler(abortController);
    return () => abortController.abort();
  }, [loadUserInfoHandler]);

  // - Event Handler(s) -
  const onSubmitAddHandler = async (
    values,
    { setErrors, setStatus, setSubmitting }
  ) => {
    try {
      const {
        firstName,
        lastName,
        email,
        phone,
        timezone,
        dateFormat,
        dateTimeFormat,
        active,
        signature,
        role,
        businessLines,
        countries,
        regions,
        locations,
      } = values;

      const roleArr = role?.map((x) => x.id);

      const accessArr = [
        {
          ObjectType: 'Country',
          Items: countries?.map((x) => ({ ID: `${x.id}`, Text: x.text })),
        },
        {
          ObjectType: 'Region',
          Items: regions?.map((x) => ({ ID: `${x.id}`, Text: x.text })),
        },
        {
          ObjectType: 'Location',
          Items: locations?.map((x) => ({ ID: `${x.id}`, Text: x.text })),
        },
        {
          ObjectType: 'BusinessLine',
          Items: businessLines?.map((x) => ({ ID: `${x.id}`, Text: x.text })),
        },
      ];

      const savingObject = {
        User: {
          UserID: dataObject.UserID ?? -1,
          Salutation: dataObject?.Salutation,
          FirstName: firstName,
          LastName: lastName,
          Company: dataObject?.Company,
          Email: email,
          Timezone: timezone?.id,
          DateFormat: dateFormat,
          DateTimeFormat: dateTimeFormat,
          UserType: dataObject?.UserType,
          DefaultRoleID: dataObject?.DefaultRoleID,
          Description: dataObject?.Description,
          Language: dataObject?.Language,
          Active: !!active,
          Signature: signature,
        },
        ContactList: [
          {
            ContactType: 'Phone',
            Value: phone,
            IsDefault: true,
          },
        ],
        // AddressList: [],
        RoleIDs: roleArr,
        // AccessControls: accessArr,
        UpdateContact: true,
        UpdateAddress: false,
        UpdateRole: true,
        UpdateUserObject: true,
      };

      if (isEditMode) {
        savingObject.UserObjects = accessArr;
        await UserApi.updateUserDetail(savingObject);
      } else {
        savingObject.AccessControls = accessArr;
        const { UserID } = await createUserPost(savingObject);
        navigate(`/users/${UserID}/edit`);
      }

      toast.success(t('Toast_UpdatedSuccessfully'));
    } catch (error) {
      setStatus({ success: false });
      setErrors({ submit: error.message });
      setSubmitting(false);
      toast.error(t(error.message));
    }
  };

  let formBody = null;
  if (isLoading) {
    formBody = (
      <>
        <Card sx={{ mt: 2 }}>
          <LoadingItemsIndicator count={6} />
        </Card>

        <Card sx={{ mt: 2 }}>
          <LoadingItemsIndicator count={4} />
        </Card>
      </>
    );
  } else {
    formBody = (
      <Formik
        enableReinitialize
        initialValues={{
          firstName: dataObject.FirstName,
          lastName: dataObject.LastName,
          email: dataObject.Email,
          phone: dataObject.Phone,
          timezone: dataObject.Timezone,
          dateFormat: dataObject.DateFormat,
          dateTimeFormat: dataObject.DateTimeFormat,
          active: dataObject.Active,
          signature: dataObject?.Signature,

          role: dataObject.Roles,
          customFunctionalities: dataObject.CustomFunctionalities,
          countries: dataObject.Countries,
          businessLines: dataObject.BusinessLines,
          regions: dataObject.Regions,
          locations: dataObject.Locations,
          selectedRadioValue: '',
        }}
        validationSchema={Yup.object().shape({
          // userName: Yup.string().max(50, t('Error_MaxLengthIs50')).required(t('Error_UsernameIsRequired')),
          firstName: Yup.string()
            .max(50, t('Error_MaxLengthIs50'))
            .required(t('Error_FirstNameIsRequired')),
          lastName: Yup.string()
            .max(50, t('Error_MaxLengthIs50'))
            .required(t('Error_LastNameIsRequired')),
          email: Yup.string()
            .email(t('Error_EmailIsInvalid'))
            .required(t('Error_EmailIsRequired')),
          dateFormat: Yup.string()
            .required(t('Error_DateFormatIsRequired')),
          dateTimeFormat: Yup.string()
            .required(t('Error_DateTimeFormatIsRequired')),
          role: Yup.array()
            .of(
              Yup.object()
                .shape({
                  id: Yup.string(),
                  text: Yup.string(),
                })
                .nullable()
            )
            .min(1, t('Error_RoleIsRequired')),
        })}
        onSubmit={onSubmitAddHandler}
      >
        {({ handleSubmit, isSubmitting }) => (
          <form>
            <IF condition={allowToSave}>
              <LoadingButton
                color="primary"
                size="small"
                startIcon={<SaveIcon size="small" />}
                variant="contained"
                onClick={handleSubmit}
                loading={isSubmitting}
                loadingPosition="start"
                disabled={isSubmitting}
              >
                {isEditMode ? t('Btn_Update') : t('Btn_Save')}
              </LoadingButton>
            </IF>

            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={12}>
                <UserDetailsForm isEditMode={isEditMode} />
              </Grid>

              <Grid item xs={12}>
                <UserRoleAndAccessForm />
              </Grid>
            </Grid>
          </form>
        )}
      </Formik>
    );
  }

  return (
    <DetailPageLayout
      title={isEditMode ? t('Header_EditUser') : t('Header_CreateUser')}
      headerText={isEditMode ? t('Header_EditUser') : t('Header_CreateUser')}
      breadcrumbsLinks={breadcrumbsLinks}
      BodyComponent={formBody}
    />
  );
};

export default UserAddEditForm;
