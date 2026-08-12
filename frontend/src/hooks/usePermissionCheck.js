import { useMemo } from 'react';
import { PermissionRights } from '../components/Guards/PermissionGuard/PermissionGuard';
import useAuth from './useAuth';

const usePermissionCheck = (permission) => {
  const { isAuthorized } = useAuth();

  const permissionSet = useMemo(
    () => ({
      canSearch: isAuthorized({ permissionCode: permission, right: PermissionRights.Search, }),
      canAdd: isAuthorized({ permissionCode: permission, right: PermissionRights.Add, }),
      canEdit: isAuthorized({ permissionCode: permission, right: PermissionRights.Edit, }),
      canDelete: isAuthorized({ permissionCode: permission, right: PermissionRights.Delete, }),
      canExport: isAuthorized({ permissionCode: permission, right: PermissionRights.Export, }),
      canApprove: isAuthorized({ permissionCode: permission, right: PermissionRights.Approve, })
    }),
    [isAuthorized, permission]
  );

  return permissionSet;
};

export default usePermissionCheck;
