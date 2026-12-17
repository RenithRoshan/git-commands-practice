
import Image from "@/app/ui/components/FallbackImage";

const RoundedImage = ({image, altImage, height=40, width=40}) => {
  return (
    <>
      <Image
        src={image}
        height={height}
        width={width}
        alt={altImage}
        className="w-[40px] h-[40px] rounded-full flex items-center aspect-square object-cover justify-center"
        unoptimized
      />
    </>
  );
};

export default RoundedImage;
