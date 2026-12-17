import AppColor from "@/lib/config/AppColors";
import React from "react";

const LoginButton = () => {
  return (
    <div>
      <button
        className="iconButton"
        style={{ backgroundColor: AppColor.grey_dark }}
      >
        <span className="lg:block">Login</span>
      </button>
    </div>
  );
};

export default LoginButton;
