import React, { useState, useEffect } from 'react';
import { IconButton, Tooltip, useTheme } from '@mui/material';
import { Fullscreen } from 'lucide-react';

const getFullscreenElement = () =>
  document.fullscreenElement ||
  document.webkitFullscreenElement ||
  document.mozFullScreenElement ||
  document.msFullscreenElement;

const FullscreenButton = () => {
  const theme = useTheme();
  const [isFullscreen, setIsFullscreen] = useState(() => !!getFullscreenElement());

  const toggleFullscreen = () => {
    if (!getFullscreenElement()) {
      // Enter fullscreen
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else if (document.exitFullscreen) {
      // Exit fullscreen
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!getFullscreenElement());
    };

    handleFullscreenChange();

    // Listen for fullscreen change events
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    // Clean up event listeners
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  // Don't render anything if already in fullscreen
  if (isFullscreen) return null;

  return (
    <Tooltip title="Enter fullscreen mode" arrow>
      <IconButton
        onClick={toggleFullscreen}
        sx={{
          position: 'fixed',
          bottom: 32,
          left: 32,
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
          '&:hover': {
            backgroundColor: theme.palette.primary.dark,
            boxShadow: 6,
          },
          width: 56,
          height: 56,
          zIndex: theme.zIndex.speedDial,
          boxShadow: theme.shadows[4],
          '&:active': {
            boxShadow: theme.shadows[8],
          },
        }}
      >
        <Fullscreen size={24} />
      </IconButton>
    </Tooltip>
  );
};

export default FullscreenButton;
