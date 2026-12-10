import { useState } from 'react';
import { Box, Card, Collapse, Divider, IconButton, Stack, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { motion, radius } from '../../../theme/tokens';

// Titled card used for filter panels and grouped content.
// Props are unchanged from the previous version.
const WidgetCard = ({ title: rawTitle, subTitle, icon, action, body, expandable, onExpand, bodyPadding = 1.5, sx, ...other }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  // Result cards are often passed no title; label them instead of showing an empty bar.
  const title = rawTitle ?? (expandable ? 'Results' : rawTitle);

  const toggle = () => {
    setIsExpanded((prevVal) => !prevVal);
    if (onExpand) {
      onExpand(isExpanded);
    }
  };

  const header = (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.25}
      onClick={expandable ? toggle : undefined}
      sx={{
        px: 2,
        minHeight: 48,
        cursor: expandable ? 'pointer' : 'default',
        userSelect: expandable ? 'none' : 'auto',
      }}
    >
      {icon && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: `${radius.sm}px`,
            bgcolor: 'action.hover',
            color: 'text.secondary',
            '& svg': { fontSize: 17 },
          }}
        >
          {icon}
        </Box>
      )}
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, flexGrow: 1, minWidth: 0 }}>
        <Typography component="div" variant="subtitle1" sx={{ fontWeight: 600, fontSize: '0.9375rem', '& .MuiBox-root': { p: 0 } }}>
          {title}
        </Typography>
        {subTitle && (
          <Typography component="div" variant="body2" color="text.secondary" noWrap>
            {subTitle}
          </Typography>
        )}
      </Box>
      {action && (
        <Box onClick={(e) => e.stopPropagation()} sx={{ display: 'flex', alignItems: 'center' }}>
          {action}
        </Box>
      )}
      {expandable && (
        <IconButton size="small" aria-label={isExpanded ? 'Collapse' : 'Expand'} aria-expanded={isExpanded}>
          <ExpandMoreIcon
            fontSize="small"
            sx={{ transition: `transform ${motion.base} ${motion.ease}`, transform: isExpanded ? 'rotate(180deg)' : 'none' }}
          />
        </IconButton>
      )}
    </Stack>
  );

  return (
    <Card {...other} sx={{ overflow: 'visible', ...sx }}>
      {header}
      {expandable ? (
        <Collapse in={isExpanded} timeout={180}>
          <Divider />
          <Box sx={{ p: bodyPadding, overflowX: 'auto' }}>{body}</Box>
        </Collapse>
      ) : (
        <>
          <Divider />
          <Box sx={{ p: bodyPadding }}>{body}</Box>
        </>
      )}
    </Card>
  );
};

export default WidgetCard;
