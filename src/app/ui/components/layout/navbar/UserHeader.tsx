import { useAuth } from "@/context/AuthContext";
import AppImages from "@/lib/config/AppImages";
import { getRandomNumber, storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import Image from "next/image";
import { useEffect, useState } from "react";

interface UserHeaderProps {
  setUserDropOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const UserHeader: React.FC<UserHeaderProps> = ({ setUserDropOpen }) => {
  const { user, isAuthenticated, openLogin } = useAuth();
  const [avatar, setAvatar] = useState(AppImages.user_icon);
  
  function onClickHandle() {
    if (!isAuthenticated) {
      setUserDropOpen(false);
      openLogin();
    } else {
      setUserDropOpen((prev) => !prev);
    }
  }

  useEffect(() => {
    if (user?.avatarUrl) {
      setAvatar(`${user.avatarUrl}?t=${getRandomNumber()}`);
    }
  }, [user?.avatarUrl]);

  return (
    <div
      onClick={onClickHandle}
      className="flex items-center gap-1.5 cursor-pointer nav-text"
    >
      <Image
        src={avatar}
        alt={user?.name ?? "User"}
        className="w-6 h-6 rounded-full object-cover"
        width={24}
        height={24}
      />
      <span>{user ? user.name : "Sign In / Sign Up"}</span>
    </div>
  );
};
