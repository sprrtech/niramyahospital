import { HeightConstants } from './constants/Animation.Constants';

const calculateSearchFilterPanelHeight = (numberOfRows) => 128 + 56 * numberOfRows;

export const calculatePanelHeight = (objFilters, isFilterVisible) => {
  // - If search filters panel is hidden, then display default height
  if (!isFilterVisible) {
    return `calc(100vh - ${HeightConstants.searchScreenLeftOverItemsHeight}px)`;
  }

  let filtersLength = 0;
  if (typeof objFilters === 'number') {
    filtersLength = objFilters;
  }

  if (typeof objFilters === 'object') {
    // - Get keys list
    filtersLength = Object.keys(objFilters).length;
  }

  let searchFilterRowsNumber = Math.floor(filtersLength / 4);
  if (filtersLength % 4 !== 0) {
    searchFilterRowsNumber += 1;
  }

  return `calc(100vh - ${
    HeightConstants.searchScreenLeftOverItemsHeight + calculateSearchFilterPanelHeight(searchFilterRowsNumber)}px)`;
};

export const calculateDataGridHeights = (isExpanded, expandedInfoSectionHeight, dataGridTableFilterHeight = null) => {
  if (isExpanded) {
    return `calc(100vh - ${HeightConstants.detailScreenLeftOverItemsHeight + HeightConstants.collapsedPanelHeight + dataGridTableFilterHeight}px)`;
  }
  return `calc(100vh - ${HeightConstants.detailScreenLeftOverItemsHeight + expandedInfoSectionHeight + dataGridTableFilterHeight}px)`;
};
