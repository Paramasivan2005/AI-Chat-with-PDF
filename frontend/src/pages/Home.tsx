import { useState } from "react";

import Sidebar from "../components/Sidebar";
import Chat from "../components/Chat";
import AuthModal, { type AuthFormData } from "../components/AuthModal";

import { useAppDispatch } from "../redux/hooks";
import { openAuthModal } from "../redux/features/uiSlice";

export default function Home() {
  const dispatch = useAppDispatch();

  // Keep actual File object outside Redux
  const [pendingAction, setPendingAction] = useState<{
    content: string;
    file: File;
  } | null>(null);

  const handleRequireAuth = (content: string, file: File) => {
    setPendingAction({ content, file });
    dispatch(openAuthModal());
  };

  const handleAuthSubmit = async (data: AuthFormData) => {
    console.log("Authentication form submitted:", data.mode);
    console.log("Pending PDF:", pendingAction?.file.name);
  };

  return (
    <>
      <div className="flex h-screen w-full overflow-hidden bg-white">
        <Sidebar />
        <Chat onRequireAuth={handleRequireAuth} />
      </div>

      <AuthModal onSubmit={handleAuthSubmit} />
    </>
  );
}
