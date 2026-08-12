import orderBy from 'lodash/orderBy';

/**
 *
 * @param {*} collection Array of object (list) to find the data
 * @param {*} keys Array of string(keys) to check duplicate records
 */
export const findDuplicateRecordsByMultipleKeys = (records, keys) => {
  const duplicates = {};
  // Iterate through each key
  keys.forEach((key) => {
    const keyDuplicates = {};
    // Group objects by the current key
    records.forEach((obj) => {
      const value = obj[key];
      if (!keyDuplicates[value]) {
        keyDuplicates[value] = [];
      }
      keyDuplicates[value].push(obj);
    });
    // Add groups with more than one entry to the duplicates object
    Object.values(keyDuplicates).forEach((group) => {
      if (group.length > 1) {
        group.forEach((obj) => {
          if (!duplicates[obj.id]) {
            duplicates[obj.id] = obj;
          }
        });
      }
    });
  });

  // Convert the duplicates object to an array
  return Object.values(duplicates);
};

/**
 *
 * @param {*} list List of records to sort
 * @param {*} fieldName key(fieldname) for sorting
 * @param {*} sortOrder sort order desc/asc
 * @returns list of sorted records
 */

export const sortListByKeyAndOrder = (list, fieldName, sortOrder = 'asc') => {
  // Validate the sortOrder
  if (!['asc', 'desc'].includes(sortOrder.toLowerCase())) {
    throw new Error('Invalid sort order. Use "asc" or "desc"');
  }

  // Perform the sorting
  return orderBy(list, [(_record) => {
    // Handle case-insensitive sorting for string fields
    if (typeof _record[fieldName] === 'string') {
      return _record[fieldName].toLowerCase();
    }
    // For boolean fields (like Acknowledged), no transformation needed
    return _record[fieldName];
  }], [sortOrder.toLowerCase()]);
};
