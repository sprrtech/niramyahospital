export const auditLevels = {
  Info: 0,
  Success: 1,
  Warning: 2,
  Error: 3
};

export const getTextColorByLevel = (level) => {
  if (level >= auditLevels.Error) return 'error.main';
  if (level >= auditLevels.Warning) return 'warning.main';
  if (level >= auditLevels.Success) return 'success.main';
  return 'text.primary';
};
