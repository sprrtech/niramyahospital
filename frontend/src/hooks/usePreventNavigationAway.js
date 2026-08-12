import { useCallback } from 'react';
import { useBeforeUnload, unstable_usePrompt as usePrompt } from 'react-router-dom';

const usePreventNavigationAway = ({ when, message }) => {
  // Show prompt when page refreshes
  useBeforeUnload(
    useCallback((event) => {
      if (when && typeof message === 'string') {
        event.preventDefault();
        event.returnValue = message;
      }
    }, [message, when])
  );

  // Show prompt when route changes
  usePrompt({
    when,
    message
  });
};

export default usePreventNavigationAway;
