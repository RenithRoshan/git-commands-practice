"use client";

import ChatBizAssistant from "@/app/ui/components/home/assistant/ChatBizAssistant";
import { useAuth } from "@/context/AuthContext";

 

export default function ClientAuthSection({ bizData }: { bizData: any }) {
  const { user, isAuthenticated } = useAuth();

  return (
    <>
      {isAuthenticated && (process.env.NEXT_PUBLIC_ENV === 'local'|| process.env.NEXT_PUBLIC_ENV === 'qa') && (
        <ChatBizAssistant
          bizData={bizData}
          accessToken={user.accessToken}
          isShowSettings={false}
        />
      )}
    </>
  );
}