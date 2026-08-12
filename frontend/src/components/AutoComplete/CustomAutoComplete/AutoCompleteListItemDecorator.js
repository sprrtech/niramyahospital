import { Chip } from '@mui/material';
import { LocationFields } from '../../../utils/constants/LocationFields.Constants';
import { isEmpty as lodashIsEmpty } from 'lodash';

export const renderOptionAutoCompleteDecorator = (props, option, objectType) => {
  if (LocationFields[objectType]) {
    return (
      <li {...props} key={option.id}>
        {option.text || ' '}
        {!option.Active && <Chip size="small" variant="filled" color="warning" sx={{ marginLeft: 0.5, fontStyle: 'italic' }} label="Inactive" />}
      </li>
    );
  }

  return null;
};

export const renderCustomTagIconAutoCompleteDecorator = (objectType, selectedItem) => {
  if (LocationFields[objectType]) {
    if (!lodashIsEmpty(selectedItem)) {
      let hasInActive = false;
      if (Array.isArray(selectedItem)) {
        hasInActive = selectedItem.some((_item) => _item.Active === false);
      } else {
        hasInActive = selectedItem?.Active === false;
      }
      if (hasInActive) {
        return <Chip size="small" variant="filled" color="warning" sx={{ marginLeft: 0.5, fontStyle: 'italic' }} label="Inactive" />;
      }
    }
  }

  return null;
};
