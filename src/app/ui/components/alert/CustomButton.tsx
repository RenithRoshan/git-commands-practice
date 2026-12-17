import AppColor from "@/lib/config/AppColors";

interface Props {
    children: any;
    disabled?: boolean;
    loading?: boolean;
    type?: 'submit' | 'button' | 'reset';
    onClick?: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
    className?: string;
    btnBgStyle?: string;
    btnHoverStyle?: string;
    btnTextSTyle?: string
  }
  export function CustomButton(props: Props) {
    const { type = 'button', children, disabled = false, loading = false, onClick, className = '', btnBgStyle, btnHoverStyle, btnTextSTyle } = props;

    const isDisabled = disabled || loading;
    return (
      <button
        className={`book-btn rounded-md bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--bg-hover-color)] btn-border-remove btn-shimmer font-bold py-2 px-4 focus:outline-none focus:shadow-outline disabled:opacity-50 ${className}`}
        disabled={isDisabled}
        style={
          {
            "--text-color": btnTextSTyle ?? AppColor.white,
            "--bg-color": btnBgStyle ?? AppColor.primary,
            "--bg-hover-color": btnHoverStyle ?? AppColor.primaryBase,
          } as React.CSSProperties
        }
        type={type}
        onClick={onClick}
      >
        {children}
      </button>
    );
  }

  export function CustomBorderButton(props: Props) {
    const { type = 'button', children, onClick, className = '', btnBgStyle, btnHoverStyle } = props;
    return (
      <button
        className={`book-btn rounded-md bg-[var(--bg-color)] hover:bg-[var(--bg-hover-color)] active:border-current btn-shimmer
            font-bold py-2 px-4 focus:outline-none focus:shadow-outline btn-border-remove ${className}`}
        style={
          {
            "--bg-color": btnBgStyle ?? AppColor.white,
            "--bg-hover-color": btnHoverStyle ?? AppColor.grey_lightest,
          } as React.CSSProperties
        }
        type={type}
        onClick={onClick}
      >
        {children}
      </button>
    );
  }
  