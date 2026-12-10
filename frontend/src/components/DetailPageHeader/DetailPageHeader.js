import { Box } from '@mui/material';
import useGoBack from '../../hooks/useGoBack';
import PageHeader from '../ui/PageHeader';

const DetailPageHeader = ({ title, breadcrumbsLinks, actionButtons, dataObject, headerStyle }) => {
  const goBackHandler = useGoBack();
  const requestId = dataObject && dataObject.RequestID;

  return (
    <PageHeader
      onBack={goBackHandler}
      breadcrumbs={breadcrumbsLinks}
      title={(
        <>
          {title || ''}
          {requestId ? (
            <Box component="span" className="requestDetails" sx={{ color: 'text.secondary', fontWeight: 500, ml: 1 }}>
              ({requestId})
            </Box>
          ) : null}
        </>
      )}
      actions={actionButtons}
      sx={{ mb: 0, ...headerStyle }}
    />
  );
};

export default DetailPageHeader;
