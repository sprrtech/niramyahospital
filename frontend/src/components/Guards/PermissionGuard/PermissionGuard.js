// import PropTypes from 'prop-types';
// import useAuth from '../../../hooks/useAuth';
// import AuthorizationError from '../../../pages/error/AuthorizationError';

const PermissionGuard = ({ children }) => {
  console.log('------');
  // const { isAuthorized } = useAuth();

  // const isAllowed = isAuthorized({ permissionCode: permission, right });
  // if (!isAllowed) {
  //   return <AuthorizationError />;
  // }

  return <>{children}</>;
};

export const PermissionRights = {
  Search: 'S',
  Add: 'I',
  Edit: 'M',
  Approve: 'A',
  Export: 'E',
  Delete: 'D',
};

export const PermissionCodes = {
  Action: 'Action',
  Email: 'Email',
  MyActions: 'MyActions',
};

export default PermissionGuard;
