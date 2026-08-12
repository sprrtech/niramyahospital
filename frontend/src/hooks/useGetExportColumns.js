import { useCallback } from 'react';

export default function useGetExportColumns() {
  const getExportColumns = useCallback((mergedColumns) => (Array.isArray(mergedColumns) ? mergedColumns.filter((x) => x.ColField !== 'Action') : []), []);

  return getExportColumns;
}
