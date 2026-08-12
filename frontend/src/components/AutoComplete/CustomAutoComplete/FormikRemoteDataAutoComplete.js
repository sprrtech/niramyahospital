import React, { useCallback } from 'react';
import RemoteDataAutoComplete from './RemoteDataAutoComplete';

const FormikRemoteDataAutoComplete = ({
  label,
  objectType,
  name,
  selectedItem,
  placeholder,
  multiple = false,
  size = 'small',
  serverFilter,
  pageSize = 50,
  fetcher,
  dedupingInterval = 10000,
  onBlur,
  error,
  helperText,
  required,
  setFieldValue,
  onSelectedItemChangedFun,
  getSourceSystem,
  optionsList,
  disabled,
  parameter,
  hideLabel,
  postFilterHandler
}) => {
  // console.log('FormikRemoteDataAutoComplete');

  const onSelectedItemChangedHandler = useCallback(
    (newValue, type, fieldName) => {
      if (onSelectedItemChangedFun) {
        onSelectedItemChangedFun(newValue, 'RemoteDataAutoComplete', fieldName);
      }
      setFieldValue(fieldName, newValue);
      if (getSourceSystem) {
        getSourceSystem(newValue.text);
      }
    },
    [onSelectedItemChangedFun, setFieldValue, getSourceSystem]
  );
  return (
    <RemoteDataAutoComplete
      label={label}
      objectType={objectType}
      name={name}
      selectedItem={selectedItem}
      placeholder={placeholder}
      multiple={multiple}
      size={size}
      serverFilter={serverFilter}
      pageSize={pageSize}
      fetcher={fetcher}
      dedupingInterval={dedupingInterval}
      onBlur={onBlur}
      error={error}
      helperText={helperText}
      required={required}
      onSelectedItemChanged={onSelectedItemChangedHandler}
      optionsList={optionsList}
      disabled={disabled}
      extraFilter={parameter}
      hideLabel={hideLabel}
      postFilterHandler={postFilterHandler}
    />
  );
};

export default React.memo(FormikRemoteDataAutoComplete);
