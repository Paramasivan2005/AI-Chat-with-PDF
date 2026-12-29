import Sidebar from "../components/Sidebar";
import Chat from "../components/Chat";
import AuthModal from "../components/AuthModal";

import { useAppDispatch } from "../redux/hooks";
import { openAuthModal } from "../redux/features/uiSlice";

export default function Home() {
  const dispatch = useAppDispatch();

  const handleRequireAuth = () => {
    dispatch(openAuthModal());
  };

  return (
    <>
      <div className="flex h-screen w-full overflow-hidden bg-white">
        <Sidebar />
        <Chat onRequireAuth={handleRequireAuth} />
      </div>

      <AuthModal />
    </>
  );
}