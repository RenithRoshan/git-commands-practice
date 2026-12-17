
"use client";

import { useEffect, useState } from "react";
import Image, { ImageProps } from "next/image";

const FALLBACK_IMAGE = "/images/image-placeholder.png";

export default function FallbackImage(props: ImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [props.src]);

  const handleError: ImageProps["onError"] = (event) => {
    props.onError?.(event);

    if (!hasError) {
      setHasError(true);
    }
  };

  return (
    <Image
      {...props}
      src={hasError ? FALLBACK_IMAGE : props.src}
      onError={handleError}
    />
  );
}
