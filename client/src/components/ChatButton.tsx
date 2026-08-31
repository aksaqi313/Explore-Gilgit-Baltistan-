import React, { useState } from "react";
import { MessageSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import ChatInterface from "./ChatInterface";
import { useAuth } from "@/hooks/use-auth";

const ChatButton: React.FC = () => {
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const { user } = useAuth();

  // Only show for travelers/customers (not vendors or admins)
  const showForUser = user && user.user_type === "customer";

  const toggleChat = () => {
    setIsChatOpen(!isChatOpen);
  };

  // If user is not logged in or is not a traveler, don't render anything
  if (!showForUser) return null;

  return (
    <>
      {/* Floating chat button */}
      {!isChatOpen && (
        <Button
          onClick={toggleChat}
          className="fixed bottom-6 right-6 rounded-full w-16 h-16 shadow-lg z-[9999] bg-gradient-to-br from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 transition-all duration-300 p-0 flex items-center justify-center transform hover:scale-105"
          aria-label="Open AI Assistant"
        >
          <MessageSquare className="h-7 w-7 text-white" />
          <span className="absolute top-0 right-0 h-3 w-3 rounded-full bg-green-500 ring-2 ring-white"></span>
        </Button>
      )}

      {/* Chat interface (shown when chat is open) */}
      {isChatOpen && (
        <div className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 w-[90vw] sm:w-[400px] h-[500px] bg-white rounded-lg shadow-xl z-[9999] border border-gray-200 flex flex-col overflow-hidden transition-all duration-300 transform origin-bottom-right">
          <div className="sticky top-0 flex items-center justify-between p-4 bg-gradient-to-r from-sky-600 to-blue-600 text-white">
            <div className="flex items-center">
              <MessageSquare className="h-5 w-5 mr-2" />
              <h3 className="font-medium">Gilgit-Baltistan AI Assistant</h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleChat}
              className="hover:bg-blue-700/30 text-white min-w-[40px] h-8 flex items-center justify-center rounded-full"
              aria-label="Close chat"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <ChatInterface onClose={toggleChat} />
        </div>
      )}
    </>
  );
};

export default ChatButton;
