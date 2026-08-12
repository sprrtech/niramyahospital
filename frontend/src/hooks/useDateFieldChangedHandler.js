import { useCallback } from 'react';
import { updateEndDate, updateStartDate } from '../utils/dateTimeUtls';

const useDateFieldChangedHandler = (dispatchValueChanged) => {
  const onFilterDateChangedHandler = useCallback(
    (fieldName, value, isDateFrom) => {
      try {
        const formatedValue = isDateFrom ? updateStartDate(value) : updateEndDate(value);
        if (dispatchValueChanged) {
          dispatchValueChanged(fieldName, formatedValue ? formatedValue.toISOString() : '');
        }
      } catch (error) {
        console.error(error);
      }
    },
    [dispatchValueChanged]
  );

  return { onFilterDateChangedHandler };
};

export default useDateFieldChangedHandler;
