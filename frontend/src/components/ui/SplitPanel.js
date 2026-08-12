import { Box } from '@mui/material';
import React, { createRef, useEffect, useState } from 'react';

const MIN_WIDTH = 75;

const LeftPane = ({ children, leftWidth, setLeftWidth }) => {
  const leftRef = createRef();

  useEffect(() => {
    if (leftRef.current) {
      if (!leftWidth) {
        setLeftWidth(leftRef.current.clientWidth);
        return;
      }

      leftRef.current.style.width = `${leftWidth}px`;
    }
  }, [leftRef, leftWidth, setLeftWidth]);

  return <Box sx={{ overflowX: 'scroll' }} ref={leftRef}>{children}</Box>;
};

const SplitPanel = ({
  left,
  right,
}) => {
  const [leftWidth, setLeftWidth] = useState(undefined);
  const [separatorXPosition, setSeparatorXPosition] = useState(undefined);
  const [dragging, setDragging] = useState(false);

  const splitPaneRef = createRef();

  const onMouseDown = (e) => {
    setSeparatorXPosition(e.clientX);
    setDragging(true);
  };

  const onTouchStart = (e) => {
    setSeparatorXPosition(e.touches[0].clientX);
    setDragging(true);
  };

  const onMove = (clientX) => {
    if (dragging && leftWidth && separatorXPosition) {
      const newLeftWidth = leftWidth + clientX - separatorXPosition;
      setSeparatorXPosition(clientX);

      if (newLeftWidth < MIN_WIDTH) {
        setLeftWidth(MIN_WIDTH);
        return;
      }

      if (splitPaneRef.current) {
        const splitPaneWidth = splitPaneRef.current.clientWidth;

        if (newLeftWidth > splitPaneWidth - MIN_WIDTH) {
          setLeftWidth(splitPaneWidth - MIN_WIDTH);
          return;
        }
      }

      setLeftWidth(newLeftWidth);
    }
  };

  useEffect(() => {
    if (splitPaneRef.current.clientWidth) {
      setLeftWidth(splitPaneRef.current.clientWidth / 2);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onMouseMove = (e) => {
    e.preventDefault();
    onMove(e.clientX);
  };

  const onTouchMove = (e) => {
    onMove(e.touches[0].clientX);
  };

  const onMouseUp = () => {
    setDragging(false);
  };

  useEffect(() => {
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('touchmove', onTouchMove);
    document.addEventListener('mouseup', onMouseUp);

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  });

  return (
    <Box
      sx={{ height: '100%',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start' }} ref={splitPaneRef}
    >
      <LeftPane leftWidth={leftWidth} setLeftWidth={setLeftWidth}>
        {left}
      </LeftPane>
      <Box
        role="presentation"
        sx={{ cursor: 'col-resize',
          alignSelf: 'stretch',
          display: 'flex',
          alignItems: 'center',
          padding: 0 }}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
        onTouchEnd={onMouseUp}
      >
        <Box sx={{ height: '100%',
          margin: 0,
          border: '1.5px solid #808080' }}
        />
      </Box>
      <Box sx={{ flex: 1, overflowX: 'scroll' }}>{right}</Box>
    </Box>
  );
};

export default SplitPanel;
