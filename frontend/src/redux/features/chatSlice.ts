import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

// individual message structure
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  fileName?: string;
  createdAt: string;
}

// individual chat structure
export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}

// complete chat state
interface ChatState {
  chats: ChatSession[];
  activeChatId: string | null;
}

// initial state
const initialState: ChatState = {
  chats: [],
  activeChatId: null,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,

  reducers: {
    // Create a new chat
    createNewChat: {
      reducer(state, action: PayloadAction<ChatSession>) {
        state.chats.unshift(action.payload);
        state.activeChatId = action.payload.id;
      },

      prepare() {
        return {
          payload: {
            id: nanoid(),
            title: "New Chat",
            messages: [],
            createdAt: new Date().toISOString(),
          },
        };
      },
    },

    // Select an existing chat
    setActiveChat(state, action: PayloadAction<string>) {
      const chatExists = state.chats.some((chat) => chat.id === action.payload);

      if (chatExists) {
        state.activeChatId = action.payload;
      }
    },

    // Add a message to active chat
    addMessage: {
      reducer(
        state,
        action: PayloadAction<{
          message: ChatMessage;
          newChat?: ChatSession;
        }>,
      ) {
        let activeChat = state.chats.find(
          (chat) => chat.id === state.activeChatId,
        );

        if (!activeChat && action.payload.newChat) {
          state.chats.unshift(action.payload.newChat);
          state.activeChatId = action.payload.newChat.id;
          activeChat = action.payload.newChat;
        }

        if (!activeChat) return;

        const isFirstMessage = activeChat.messages.length === 0;

        activeChat.messages.push(action.payload.message);

        // Set chat title using the first user message
        if (isFirstMessage && action.payload.message.role === "user") {
          activeChat.title =
            action.payload.message.content.slice(0, 32) || "New Chat";
        }
      },

      prepare(role: "user" | "assistant", content: string, fileName?: string) {
        const message: ChatMessage = {
          id: nanoid(),
          role,
          content,
          fileName,
          createdAt: new Date().toISOString(),
        };

        const newChat: ChatSession = {
          id: nanoid(),
          title: "New Chat",
          messages: [],
          createdAt: new Date().toISOString(),
        };

        return {
          payload: {
            message,
            newChat,
          },
        };
      },
    },

    // Delete a chat
    deleteChat(state, action: PayloadAction<string>) {
      state.chats = state.chats.filter((chat) => chat.id !== action.payload);

      if (state.activeChatId === action.payload) {
        state.activeChatId = state.chats[0]?.id ?? null;
      }
    },

    // Clear messages in active chat
    clearChat(state) {
      const activeChat = state.chats.find(
        (chat) => chat.id === state.activeChatId,
      );

      if (activeChat) {
        activeChat.messages = [];
        activeChat.title = "New Chat";
      }
    },
  },
});

export const {
  createNewChat,
  setActiveChat,
  addMessage,
  deleteChat,
  clearChat,
} = chatSlice.actions;

export default chatSlice.reducer;