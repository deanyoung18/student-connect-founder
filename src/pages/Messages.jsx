import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import ConversationList from "../components/messages/ConversationList";
import ChatView from "../components/messages/ChatView";
import NewChatModal from "../components/messages/NewChatModal";

export default function Messages() {
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [prefillMessage, setPrefillMessage] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
      } catch (error) {
        base44.auth.redirectToLogin();
      }
    };
    fetchUser();
  }, []);

  // Handle URL parameters for direct conversation opening
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const conversationId = params.get("conversationId");
    const prefill = params.get("prefill");
    
    if (prefill) {
      setPrefillMessage(decodeURIComponent(prefill));
    }
    
    if (conversationId && conversations.length > 0) {
      const convo = conversations.find(c => c.id === conversationId);
      if (convo) {
        setSelectedConversation(convo);
      }
    }
  }, [window.location.search]);

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['conversations', currentUser?.email],
    queryFn: async () => {
      if (!currentUser) return [];
      const allConvos = await base44.entities.Conversation.list('-last_timestamp');
      return allConvos.filter(c => c.participants?.includes(currentUser.email));
    },
    enabled: !!currentUser,
    refetchInterval: 3000,
  });

  const handleStartNewChat = async (otherUserEmail) => {
    // Check if conversation already exists
    const existing = conversations.find(c => 
      c.participants.includes(otherUserEmail) && c.participants.includes(currentUser.email)
    );
    
    if (existing) {
      setSelectedConversation(existing);
    } else {
      // Create new conversation
      const newConvo = await base44.entities.Conversation.create({
        participants: [currentUser.email, otherUserEmail],
        last_message: "",
        last_timestamp: new Date().toISOString(),
        unread_by: []
      });
      setSelectedConversation(newConvo);
      queryClient.invalidateQueries(['conversations']);
    }
    setIsNewChatOpen(false);
  };

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 text-[#00C9A7] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto h-screen flex">
        {/* Conversation List */}
        <div className={`${selectedConversation ? 'hidden md:block' : 'block'} w-full md:w-96 border-r border-gray-200 bg-white`}>
          <ConversationList
            conversations={conversations}
            currentUser={currentUser}
            selectedConversation={selectedConversation}
            onSelectConversation={setSelectedConversation}
            onNewChat={() => setIsNewChatOpen(true)}
            isLoading={isLoading}
          />
        </div>

        {/* Chat View */}
        <div className={`${selectedConversation ? 'block' : 'hidden md:block'} flex-1`}>
          {selectedConversation ? (
            <ChatView
              conversation={selectedConversation}
              currentUser={currentUser}
              onBack={() => setSelectedConversation(null)}
              prefillMessage={prefillMessage}
              onMessageSent={() => setPrefillMessage("")}
            />
          ) : (
            <div className="hidden md:flex items-center justify-center h-full text-center p-8">
              <div>
                <h3 className="text-2xl font-bold text-[#333333] mb-2">Select a conversation</h3>
                <p className="text-[#6B7280]">Choose a conversation from the list or start a new chat</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <NewChatModal
        isOpen={isNewChatOpen}
        onClose={() => setIsNewChatOpen(false)}
        onSelectUser={handleStartNewChat}
        currentUserEmail={currentUser.email}
      />
    </div>
  );
}