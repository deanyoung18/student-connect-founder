import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MessageSquarePlus, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function ConversationList({
  conversations,
  currentUser,
  selectedConversation,
  onSelectConversation,
  onNewChat,
  isLoading
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const getOtherParticipant = (conversation) => {
    return conversation.participants?.find(p => p !== currentUser.email) || "";
  };

  const isUnread = (conversation) => {
    return conversation.unread_by?.includes(currentUser.email);
  };

  const filteredConversations = conversations.filter(convo => {
    const otherUser = getOtherParticipant(convo);
    return otherUser.toLowerCase().includes(searchTerm.toLowerCase()) ||
           convo.last_message?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-[#333333]">Messages</h2>
          <Button
            onClick={onNewChat}
            size="icon"
            className="bg-[#00C9A7] hover:bg-[#00B396]"
          >
            <MessageSquarePlus className="w-5 h-5" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
          <Input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-[#00C9A7] animate-spin" />
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-[#6B7280]">No conversations yet</p>
            <Button
              onClick={onNewChat}
              variant="outline"
              className="mt-4"
            >
              Start your first chat
            </Button>
          </div>
        ) : (
          filteredConversations.map((conversation) => {
            const otherUser = getOtherParticipant(conversation);
            const unread = isUnread(conversation);

            return (
              <button
                key={conversation.id}
                onClick={() => onSelectConversation(conversation)}
                className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b border-gray-100 ${
                  selectedConversation?.id === conversation.id ? 'bg-gray-50' : ''
                }`}
              >
                {/* Avatar */}
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold">
                    {otherUser.charAt(0).toUpperCase()}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`font-semibold text-[#333333] truncate ${unread ? 'font-bold' : ''}`}>
                      {otherUser.split('@')[0]}
                    </h3>
                    {conversation.last_timestamp && (
                      <span className="text-xs text-[#6B7280] ml-2 flex-shrink-0">
                        {formatDistanceToNow(new Date(conversation.last_timestamp), { addSuffix: true })}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <p className={`text-sm text-[#6B7280] truncate ${unread ? 'font-semibold' : ''}`}>
                      {conversation.last_message || "Start a conversation"}
                    </p>
                    {unread && (
                      <div className="w-2 h-2 rounded-full bg-[#00C9A7] flex-shrink-0" />
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}