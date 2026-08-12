import { useCallback } from 'react';
import { useSelector } from 'react-redux';

const useAuth = () => {
  const { isAuthenticated, user, username } = useSelector((state) => state.auth);

  const isAuthorized = useCallback(
    () => true,
    []
  );

  return {
    isAuthenticated,
    user,
    isAuthorized,
    username,
  };
};

export default useAuth;
