import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const useBreadcrumb = (id) => {
  const { t } = useTranslation();
  const { state } = useLocation();

  if (state?.match(/^\/cycles\/[^/]*\/edit/)) {
    return { to: `/cycles/${id}/edit`, text: t('Breadcrumb_EditCycle') };
  }

  return (
    { to: '/cycles', text: t('Breadcrumb_Cycles') }
  );
};

export default useBreadcrumb;
