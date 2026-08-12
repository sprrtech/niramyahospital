import { Helmet } from 'react-helmet-async';
import { Box, Collapse, Container, Stack, Typography } from '@mui/material';
import BreadcrumbNav from '../../BreadcrumbNav/BreadcrumbNav';
import useSettings from '../../../hooks/useSettings';
import PropTypes from 'prop-types';
import { AnimationConstants } from '../../../utils/constants/Animation.Constants';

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
  const { settings } = useSettings();
  const isShowNavBar = navLinks && navLinks.length > 0;

  return (
    <>
      <Helmet>
        <title>{title}</title>
      </Helmet>

      <Box
        sx={{
          minHeight: '100%',
          py: 4,
        }}
      >
        <Container maxWidth={settings.compact ? 'xl' : false}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={2}
          >
            <Box>
              <Typography color="textPrimary" variant="h5">
                {headerText}
              </Typography>

              {isShowNavBar && (
                <BreadcrumbNav links={navLinks} sx={{ mt: 1 }} />
              )}
            </Box>

            <Box>{HeaderActionComponent}</Box>
          </Stack>

          <Collapse
            in={!!isFilterVisible}
            timeout={AnimationConstants.TransitionDurationInMs}
          >
            <Box sx={{ mt: 3 }}>{FilterComponent}</Box>
          </Collapse>

          <Box sx={{ mt: 3 }}>{ResultComponent}</Box>
        </Container>
      </Box>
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
