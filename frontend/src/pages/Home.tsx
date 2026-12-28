import { useState } from "react";

import Sidebar from "../components/Sidebar";
import Chat from "../components/Chat";
import AuthModal, { type AuthFormData } from "../components/AuthModal";

export default function Home() {
  // Auth modal state (will move to Redux uiSlice later)
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Keep the actual File object outside Redux
  const [pendingAction, setPendingAction] = useState<{
    content: string;
    file: File;
  } | null>(null);

  // Called when guest user tries to upload a PDF
  const handleRequireAuth = (content: string, file: File) => {
    setPendingAction({ content, file });
    setIsAuthOpen(true);
  };

  // Authentication form submission
  const handleAuthSubmit = async (data: AuthFormData) => {
    console.log("Authentication form submitted:", data.mode);

    // Backend authentication integration will come later.
    console.log("Pending PDF:", pendingAction?.file.name);
  };

  return (
    <>
      <div className="flex h-screen w-full overflow-hidden bg-white">
        <Sidebar />

        <Chat onRequireAuth={handleRequireAuth} />
      </div>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSubmit={handleAuthSubmit}
      />
    </>
  );
}
