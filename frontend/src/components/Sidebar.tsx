import { useState } from "react";

import {
  Plus,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
  FileText,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../redux/hooks";

import {
  createNewChat,
  setActiveChat,
  deleteChat,
} from "../redux/features/chatSlice";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  // Redux hooks
  const dispatch = useAppDispatch();

  // Get chat data from Redux store
  const chats = useAppSelector((state) => state.chat.chats);
  const activeChatId = useAppSelector((state) => state.chat.activeChatId);

  // Create new chat
  const handleNewChat = () => {
    dispatch(createNewChat());
  };

  // Select existing chat
  const handleSelectChat = (id: string) => {
    dispatch(setActiveChat(id));
  };

  // Delete chat
  const handleDeleteChat = (id: string) => {
    dispatch(deleteChat(id));
  };

  return (
    <aside
      className={`flex h-screen shrink-0 flex-col border-r border-gray-200 bg-[#faf9fc] transition-all duration-300 ${
        collapsed ? "w-18" : "w-67.5"
      }`}
    >
      <div className="flex h-17 items-center justify-between px-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white">
              <FileText size={19} />
            </div>

            <h1 className="text-lg font-bold text-gray-900">
              DocuMind <span className="text-violet-600">AI</span>
            </h1>
          </div>
        )}

        <button
          onClick={() => setCollapsed((prev) => !prev)}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-200"
        >
          {collapsed ? (
            <PanelLeftOpen size={19} />
          ) : (
            <PanelLeftClose size={19} />
          )}
        </button>
      </div>

      <div className="px-3 pt-4">
        <button
          onClick={handleNewChat}
          className={`flex w-full items-center gap-3 rounded-xl bg-violet-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <Plus size={19} />
          {!collapsed && "New Chat"}
        </button>
      </div>

      <div className="mt-8 flex-1 overflow-y-auto px-3">
        {!collapsed && (
          <p className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Recent Chats
          </p>
        )}

        <div className="space-y-1">
          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`group flex items-center rounded-lg ${
                activeChatId === chat.id
                  ? "bg-violet-100 text-violet-700"
                  : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              <button
                onClick={() => handleSelectChat(chat.id)}
                title={chat.title}
                className={`flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-left text-sm ${
                  collapsed ? "justify-center" : ""
                }`}
              >
                <MessageSquare size={17} className="shrink-0" />

                {!collapsed && <span className="truncate">{chat.title}</span>}
              </button>

              {!collapsed && (
                <button
                  onClick={() => handleDeleteChat(chat.id)}
                  className="mr-2 rounded-md p-1.5 text-gray-400 opacity-0 transition hover:bg-red-100 hover:text-red-600 group-hover:opacity-100"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-200 p-3">
        <div
          className={`flex items-center gap-3 rounded-xl p-2 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
            G
          </div>

          {!collapsed && (
            <div>
              <p className="text-sm font-semibold text-gray-800">Guest User</p>
              <p className="text-xs text-gray-400">Free plan</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
