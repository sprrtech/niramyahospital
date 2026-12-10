import { Helmet } from 'react-helmet-async';
import { Box } from '@mui/material';
import DetailPageHeader from '../../DetailPageHeader/DetailPageHeader';
import { PageContainer } from '../../ui/PageHeader';

const DetailPageLayout = ({
  title = '',
  headerText = '',
  breadcrumbsLinks = [],
  BodyComponent,
  ActionCommandComponent,
  dataObject,
  headerStyle
}) => (
  <>
    <Helmet>
      <title>{title ? `${title} · HospitalCare` : 'HospitalCare'}</title>
    </Helmet>

    <PageContainer>
      <DetailPageHeader
        title={headerText}
        breadcrumbsLinks={breadcrumbsLinks}
        actionButtons={ActionCommandComponent}
        dataObject={dataObject}
        headerStyle={headerStyle}
      />
      {BodyComponent && <Box mt={3}>{BodyComponent}</Box>}
    </PageContainer>
  </>
);

export default DetailPageLayout;
