import { useEffect, useRef, useState } from "react";

import {
  Paperclip,
  Send,
  FileText,
  X,
  Bot,
  User,
  Sparkles,
  BookOpen,
  FileSearch,
  FileQuestion,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../redux/hooks";

import { addMessage } from "../redux/features/chatSlice";

interface ChatProps {
  onRequireAuth: (content: string, file: File) => void;
}

const suggestions = [
  {
    icon: FileSearch,
    title: "Summarize a document",
    description: "Get the key points from your PDF",
  },
  {
    icon: BookOpen,
    title: "Explain a concept",
    description: "Understand difficult topics easily",
  },
  {
    icon: FileQuestion,
    title: "Find important information",
    description: "Extract answers from your document",
  },
];

export default function Chat({ onRequireAuth }: ChatProps) {
  const [input, setInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");

  const dispatch = useAppDispatch();

  // Get active chat from Redux
  const activeChat = useAppSelector((state) =>
    state.chat.chats.find((chat) => chat.id === state.chat.activeChatId),
  );

  const title = activeChat?.title ?? "New Conversation";
  const messages = activeChat?.messages ?? [];

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Validate selected PDF
  const handleFileSelect = (file?: File) => {
    if (!file) return;

    setFileError("");

    if (file.type !== "application/pdf") {
      setFileError("Only PDF files are supported.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFileError("PDF size should be less than 10 MB.");
      return;
    }

    setSelectedFile(file);
  };

  // Send message
  const handleSend = () => {
    if (!input.trim() && !selectedFile) return;

    // Guest users must authenticate before uploading a PDF
    if (selectedFile) {
      onRequireAuth(input.trim(), selectedFile);
      return;
    }

    const message = input.trim();

    // Save user message in Redux
    dispatch(addMessage("user", message));

    setInput("");

    // Temporary demo response until backend integration
    window.setTimeout(() => {
      dispatch(
        addMessage(
          "assistant",
          "Your message has been received! Backend integration will enable real PDF analysis and AI-powered answers.",
        ),
      );
    }, 800);
  };

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-white">
      {/* Header */}
      <header className="flex h-17 shrink-0 items-center justify-between border-b border-gray-100 px-5 sm:px-8">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>

          <p className="mt-0.5 text-xs text-gray-400">
            Your AI document assistant
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5">
          <span className="h-2 w-2 rounded-full bg-green-500" />

          <span className="text-xs font-medium text-violet-700">
            AI Assistant
          </span>
        </div>
      </header>

      {/* Conversation */}
      <section className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center px-5 py-12">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
              <Sparkles size={30} />
            </div>

            <h2 className="text-center text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Chat with your documents
            </h2>

            <p className="mt-3 max-w-lg text-center text-sm leading-6 text-gray-500">
              Upload your PDF and start asking questions. Get summaries,
              insights, and answers from your documents.
            </p>

            <div className="mt-10 grid w-full gap-3 sm:grid-cols-3">
              {suggestions.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.title}
                    onClick={() => setInput(item.title)}
                    className="rounded-2xl border border-gray-200 p-4 text-left transition hover:border-violet-300 hover:bg-violet-50"
                  >
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                      <Icon size={18} />
                    </div>

                    <p className="text-sm font-semibold text-gray-800">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-7 px-5 py-8">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                    <Bot size={19} />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    message.role === "user"
                      ? "bg-violet-600 text-white"
                      : "border border-gray-100 bg-gray-50 text-gray-800"
                  }`}
                >
                  {message.fileName && (
                    <div className="mb-2 flex items-center gap-2 rounded-lg bg-white/15 p-2 text-xs">
                      <FileText size={16} />
                      <span className="truncate">{message.fileName}</span>
                    </div>
                  )}

                  <p className="whitespace-pre-wrap text-sm leading-6">
                    {message.content}
                  </p>
                </div>

                {message.role === "user" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                    <User size={18} />
                  </div>
                )}
              </div>
            ))}

            <div ref={messagesEndRef} />
          </div>
        )}
      </section>

      {/* Composer */}
      <div className="shrink-0 px-4 pb-5 pt-2">
        <div className="mx-auto max-w-3xl">
          {selectedFile && (
            <div className="mb-3 flex items-center justify-between rounded-xl border border-violet-200 bg-violet-50 p-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-white p-2 text-violet-600">
                  <FileText size={19} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-800">
                    {selectedFile.name}
                  </p>

                  <p className="text-xs text-gray-500">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedFile(null);

                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-violet-100"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {fileError && (
            <p className="mb-2 text-xs text-red-500">{fileError}</p>
          )}

          <div className="flex items-end gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm transition focus-within:border-violet-300 focus-within:ring-2 focus-within:ring-violet-100">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(event) => handleFileSelect(event.target.files?.[0])}
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              title="Attach PDF"
              className="mb-0.5 rounded-xl p-2.5 text-gray-500 transition hover:bg-gray-100 hover:text-violet-600"
            >
              <Paperclip size={20} />
            </button>

            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  handleSend();
                }
              }}
              rows={1}
              placeholder="Ask anything about your documents..."
              className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-2 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />

            <button
              onClick={handleSend}
              disabled={!input.trim() && !selectedFile}
              className="mb-0.5 rounded-xl bg-violet-600 p-2.5 text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={19} />
            </button>
          </div>

          <p className="mt-3 text-center text-[11px] text-gray-400">
            DocuMind AI can make mistakes. Verify important information.
          </p>
        </div>
      </div>
    </main>
  );
}
