import React, { useCallback } from 'react';
import FixedOptionsAutoComplete from './FixedOptionsAutoComplete';

const FormikFixedOptionsAutoComplete = ({
  label,
  options,
  name,
  multiple,
  placeholder,
  size = 'small',
  applyFilter, // Is to filter options if applicable
  selectedItem,
  onBlur,
  error,
  helperText,
  required,
  setFieldValue,
}) => {
  // console.log('FormikFixedOptionsAutoComplete');

  const onSelectedItemChangedHandler = useCallback(
    (newValue, type, fieldName) => {
      setFieldValue(fieldName, newValue);
    },
    [setFieldValue]
  );

  return (
    <FixedOptionsAutoComplete
      label={label}
      options={options}
      name={name}
      selectedItem={selectedItem}
      placeholder={placeholder}
      multiple={multiple}
      size={size}
      applyFilter={applyFilter}
      onBlur={onBlur}
      error={error}
      helperText={helperText}
      required={required}
      onSelectedItemChanged={onSelectedItemChangedHandler}
    />
  );
};

export default React.memo(FormikFixedOptionsAutoComplete);
