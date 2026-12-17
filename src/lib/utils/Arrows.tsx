import * as React from "react";


interface LeftArrowProps {
  customLeftArrow?: React.ReactElement<any> | null;
  previous: () => void;
  disabled?: boolean;
  rtl?: boolean;
}
interface RightArrowProps {
  customRightArrow?: React.ReactElement<any> | null;
  next: () => void;
  disabled?: boolean;
  rtl?: boolean;
}

const LeftArrow = ({
  customLeftArrow,
  previous,
  disabled,
  rtl
}: LeftArrowProps): React.ReactElement<any> => {
  if (customLeftArrow) {
    return React.cloneElement(customLeftArrow, {
      onClick: () => previous(),
      disabled: disabled,
      rtl: rtl
    });
  }
  const rtlClassName = rtl ? "rtl" : "";

  return (
    <button
      aria-label="Go to previous slide"
      className={`image_arrow image_arrow--left ${rtlClassName}`}
      onClick={() => previous()}
      type="button"
      disabled={disabled}
    />
  );
};
const RightArrow = ({
  customRightArrow,
  next,
  disabled,
  rtl
}: RightArrowProps): React.ReactElement<any> => {
  if (customRightArrow) {
    return React.cloneElement(customRightArrow, {
      onClick: () => next(),
      disabled: disabled,
      rtl: rtl
    });
  }
  const rtlClassName = rtl ? "rtl" : "";

  return (
    <button
      aria-label="Go to next slide"
      className={`image_arrow image_arrow--right ${rtlClassName}`}
      onClick={() => next()}
      type="button"
      disabled={disabled}
    />
  );
};

export { LeftArrow, RightArrow };