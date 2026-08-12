import React, { useEffect } from 'react';
// import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
// import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
// import Button from '@mui/material/Button';
// import BackupTwoToneIcon from '@mui/icons-material/BackupTwoTone';
import RemoveRedEyeOutlinedIcon from '@mui/icons-material/RemoveRedEyeOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { Dialog, DialogContent, styled } from '@mui/material';

const ContainerWrapper = styled('div')(() => ({
  '.card-body:hover': {
    '& .card-action': {
      visibility: 'visible',
    },
  },
  small: {
    color: '#CF6679'
  }
}));

const ActionContainer = styled('div')(() => ({
  backgroundColor: '#8d8989a1',
  display: 'flex',
  justifyContent: 'center',
  flexWrap: 'wrap',
  gap: '14px',
  padding: '5%',
  visibility: 'hidden',
  borderRadius: '25rem'
}));

const defaultProps = {
  files: [],
  sx: { maxWidth: 200, height: '100%' },
  maxSize: 5242880
};

function UploadImage({ onChangeEvent, files, sx, maxSize }) {
  const [uploadImgs, setuploadImgs] = React.useState('/static/images/undraw_add_file2_gvbb.svg');
  const [openViewImage, setOpenViewImage] = React.useState(false);
  const [errMsg, setErrMsg] = React.useState(false);

  useEffect(() => {
    if (files.length) {
      setuploadImgs(URL.createObjectURL(files[0]));
    }
  }, [files]);

  const handleImgUplaod = ({ target }) => {
    if (target?.files[0].size < maxSize) {
      setuploadImgs(URL.createObjectURL(target?.files[0]));
      onChangeEvent(target?.files);
      setErrMsg(false);
    } else {
      setErrMsg(true);
    }
  };

  const deleteImage = () => {
    setuploadImgs('/static/images/undraw_add_file2_gvbb.svg');
    onChangeEvent(null);
  };

  const toggalViewImage = () => {
    setOpenViewImage((pre) => !(pre));
  };

  const HoverComponents = () => (
    <div style={{
      position: 'absolute',
      right: 0,
      top: '38%',
      backgroundColor: 'rgba(255, 255, 255, 0)',
      width: '100%',
      padding: '0 40px',
      height: '1px',
      overflowY: 'visible'
    }}
    >
      <ActionContainer sx={{ boxShadow: 2 }} className="card-action">
        <RemoveRedEyeOutlinedIcon fontSize="medium" onClick={toggalViewImage} />
        <DeleteOutlineOutlinedIcon fontSize="medium" onClick={deleteImage} />
      </ActionContainer>
    </div>);

  const DialogBox = () => (
    <Dialog open={openViewImage} onClose={toggalViewImage}>
      <DialogContent>
        <img alt="logo" height="auto" width="100%" src={uploadImgs} />
      </DialogContent>
    </Dialog>
  );

  return (
    <ContainerWrapper>
      <Card variant="elevation" sx={sx}>
        <CardContent
          sx={{
            textAlign: 'center',
            position: 'relative',
            p: '2px !important',
            height: '100%',
            minHeight: '10rem',
            display: 'grid',
            placeContent: 'center'
          }}
          className="card-body"
        >
          {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
          <label>
            <input
              type="file"
              accept=".jpg,.png,.jpeg"
              style={{ height: 0, width: 0 }} onChange={handleImgUplaod}
            />
            <img alt="logo" height="auto" width="100%" src={uploadImgs} />
          </label>
          {Boolean(files?.length) && <HoverComponents />}
          {errMsg && <small> File size must be less then 5mb </small>}
        </CardContent>
        {Boolean(files?.length) && <DialogBox />}
      </Card>
    </ContainerWrapper>
  );
}

UploadImage.defaultProps = defaultProps;
export default UploadImage;
