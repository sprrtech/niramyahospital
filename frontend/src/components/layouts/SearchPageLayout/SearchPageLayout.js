import { Helmet } from 'react-helmet-async';
import { Box, Collapse } from '@mui/material';
import PropTypes from 'prop-types';
import { AnimationConstants } from '../../../utils/constants/Animation.Constants';
import PageHeader, { PageContainer } from '../../ui/PageHeader';

const SearchPageLayout = (props) => {
  const {
    title = '',
    headerText = '',
    navLinks = [],
    isFilterVisible = true,
    HeaderActionComponent,
    FilterComponent,
    ResultComponent,
  } = props;

  return (
    <>
      <Helmet>
        <title>{title ? `${title} · HospitalCare` : 'HospitalCare'}</title>
      </Helmet>

      <PageContainer>
        <PageHeader title={headerText} breadcrumbs={navLinks} actions={HeaderActionComponent} />

        <Collapse in={!!isFilterVisible} timeout={AnimationConstants.TransitionDurationInMs}>
          {FilterComponent && <Box sx={{ mb: 2.5 }}>{FilterComponent}</Box>}
        </Collapse>

        <Box>{ResultComponent}</Box>
      </PageContainer>
    </>
  );
};

SearchPageLayout.propTypes = {
  title: PropTypes.string,
  headerText: PropTypes.string,
  navLinks: PropTypes.array,
  isFilterVisible: PropTypes.bool,
  HeaderActionComponent: PropTypes.node,
  FilterComponent: PropTypes.node,
  ResultComponent: PropTypes.node,
};

export default SearchPageLayout;
