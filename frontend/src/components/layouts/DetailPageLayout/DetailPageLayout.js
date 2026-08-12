import { Helmet } from 'react-helmet-async';
import { Box, Container } from '@mui/material';
import useSettings from '../../../hooks/useSettings';
import DetailPageHeader from '../../DetailPageHeader/DetailPageHeader';

const DetailPageLayout = ({
  title = '',
  headerText = '',
  breadcrumbsLinks = [],
  BodyComponent,
  ActionCommandComponent,
  dataObject,
  headerStyle
}) => {
  const { settings } = useSettings();

  return (
    <>
      <Helmet>
        <title>{title}</title>
      </Helmet>

      <Box
        sx={{
          minHeight: '100%',
          pb: 4,
        }}
      >
        <Container maxWidth={settings.compact ? 'xl' : false}>
          <DetailPageHeader
            title={headerText}
            breadcrumbsLinks={breadcrumbsLinks}
            actionButtons={ActionCommandComponent}
            dataObject={dataObject}
            headerStyle={headerStyle}
          />
          {BodyComponent && <Box mt={3}>{BodyComponent}</Box>}
        </Container>
      </Box>
    </>
  );
};

export default DetailPageLayout;
