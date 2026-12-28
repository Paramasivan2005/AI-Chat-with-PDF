import { useState } from "react";

import Sidebar, { type ChatItem } from "../components/Sidebar";
import Chat, { type Message } from "../components/Chat";
import AuthModal, { type AuthFormData } from "../components/AuthModal";

interface Conversation extends ChatItem {
  messages: Message[];
}

export default function Home() {
  const [chats, setChats] = useState<Conversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [pendingAction, setPendingAction] = useState<{
    content: string;
    file: File;
  } | null>(null);

  const activeChat = chats.find((chat) => chat.id === activeChatId);

  const handleNewChat = () => {
    const newChat: Conversation = {
      id: crypto.randomUUID(),
      title: "New Chat",
      messages: [],
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };

  const handleDeleteChat = (id: string) => {
    const updatedChats = chats.filter((chat) => chat.id !== id);

    setChats(updatedChats);

    if (activeChatId === id) {
      setActiveChatId(updatedChats[0]?.id ?? null);
    }
  };

  const handleSend = (content: string, file: File | null) => {
    const chatId = activeChatId ?? crypto.randomUUID();

    const currentChat = chats.find((chat) => chat.id === chatId);

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: content || "Please analyze this PDF.",
      fileName: file?.name,
      createdAt: new Date().toISOString(),
    };

    const updatedChat: Conversation = {
      id: chatId,
      title:
        currentChat?.messages.length === 0
          ? content.slice(0, 32) || file?.name || "New Chat"
          : (currentChat?.title ?? "New Chat"),
      messages: [...(currentChat?.messages ?? []), userMessage],
    };

    setChats((prev) => [
      updatedChat,
      ...prev.filter((chat) => chat.id !== chatId),
    ]);

    setActiveChatId(chatId);

    // Temporary demo AI response
    window.setTimeout(() => {
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          "Your message has been received! Real AI responses will be available after backend integration.",
        createdAt: new Date().toISOString(),
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [...chat.messages, assistantMessage],
              }
            : chat,
        ),
      );
    }, 800);
  };

  const handleRequireAuth = (content: string, file: File) => {
    setPendingAction({ content, file });
    setIsAuthOpen(true);
  };

  // Authentication API will be connected here later.
  const handleAuthSubmit = async (data: AuthFormData) => {
    // data contains mode, name, email and password.
    // Do not treat this as successful authentication yet.
    // Connect login/signup/forgot-password API here.
    console.log("Authentication form submitted:", data.mode);
  };

  return (
    <>
      <div className="flex h-screen w-full overflow-hidden bg-white">
        <Sidebar
          chats={chats}
          activeChatId={activeChatId}
          onNewChat={handleNewChat}
          onSelectChat={setActiveChatId}
          onDeleteChat={handleDeleteChat}
        />

        <Chat
          title={activeChat?.title ?? "New Conversation"}
          messages={activeChat?.messages ?? []}
          onSend={handleSend}
          onRequireAuth={handleRequireAuth}
        />
      </div>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSubmit={handleAuthSubmit}
      />
    </>
  );
}
