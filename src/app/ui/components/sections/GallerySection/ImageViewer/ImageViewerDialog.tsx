'use client';
import {
  Dialog,
  Typography,
  IconButton,
  DialogContent,
  useMediaQuery,
  useTheme,
  DialogTitle,
  Box,
  DialogActions,
} from "@mui/material";
import * as React from "react";
import "react-multi-carousel/lib/styles.css";
import Image from "@/app/ui/components/FallbackImage";
import ExitIcon from "@/app/ui/components/alert/ExitIcon";
import TagListItem from "@/app/ui/components/TagListItem";
import { Transition } from "@/lib/utils/transition";
import AppColor from "@/lib/config/AppColors";
import { LeftArrow, RightArrow } from "@/lib/utils/Arrows";
import { BizMediaProps } from "@/types/BizMediaProps";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  items: BizMediaProps[];
  index?: number;
}

const ImageViewerDialog = ({ isOpen, onClose, items, index = 0 }: Props) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("md"));

  const [currentIndex, setCurrentIndex] = React.useState<number>(0);

  React.useEffect(() => {
    console.log(`currentIndex === > ${index}`);

    setCurrentIndex(index);
    console.log(`currentIndex === > ${index}`);
    return () => {};
  }, [index]);

  const handleNext = () => {
    console.log(`currentIndex ==== ${index}`);

    setCurrentIndex((prevIndex) => (prevIndex + 1) % items.length);
  };

  const handlePrev = () => {
    console.log(`currentIndex ==== ${currentIndex}`);

    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + items.length) % items.length
    );
  };

  const buttonClassName =
    "h-full px-6 transition-all ease-in-out hover:scale-110 hover:text-black dark:hover:text-grey flex items-center justify-center";

  return (
    <Dialog
      fullScreen={fullScreen}
      open={isOpen}
      onClose={() => onClose()}
 slots={{
          transition: Transition,
        }}      fullWidth={true}
      maxWidth={"md"}
    >
      <DialogTitle className="relative">
        <IconButton
          edge="start"
          color="inherit"
          onClick={() => onClose()}
          aria-label="close"
          sx={{
            position: "absolute",
            right: 8,
            top: 2,
          }}
        >
          <ExitIcon iconColor={AppColor.black}/>
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <div style={styles.carouselContainer} className="mx-8">
          <LeftArrow previous={handlePrev} />

          <div>
            <Image
              src={items[currentIndex].url}
              alt={items[currentIndex].alt}
              width={1280}
              height={853}
              priority
              // onLoad={() => setLoaded(true)}
            />
          </div>
          <RightArrow next={handleNext} />
        </div>
        <Box sx={{ width: "100%", textAlign: "center", padding: "10px" }}>
          <Typography variant="subtitle1">
            {items[currentIndex].tags.length > 0 && (
              <div className="">
                <TagListItem tags={items[currentIndex].tags} />
              </div>
            )}
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ImageViewerDialog;

const styles = {
  carouselContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  imageContainer: {
    width: "900px",
    height: "900px",
    overflow: "hidden",
  },
};
