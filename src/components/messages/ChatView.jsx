import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Send, Smile, Loader2 } from "lucide-react";
import { format } from "date-fns";

const EMOJI_LIST = ["😊", "👍", "❤️", "🎉", "🔥", "👏", "💯", "✨"];

export default function ChatView({ conversation, currentUser, onBack, prefillMessage = "", onMessageSent }) {
  const [message, setMessage] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  const otherParticipant = conversation.participants?.find(p => p !== currentUser.email) || "";

  // Set prefill message when provided
  useEffect(() => {
    if (prefillMessage) {
      setMessage(prefillMessage);
    }
  }, [prefillMessage]);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages', conversation.id],
    queryFn: async () => {
      const msgs = await base44.entities.Message.filter(
        { conversation_id: conversation.id },
        'created_date'
      );
      return msgs;
    },
    refetchInterval: 2000,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (text) => {
      const newMessage = await base44.entities.Message.create({
        conversation_id: conversation.id,
        sender_email: currentUser.email,
        sender_name: currentUser.full_name,
        text,
        timestamp: new Date().toISOString(),
      });

      // Update conversation
      await base44.entities.Conversation.update(conversation.id, {
        last_message: text,
        last_timestamp: new Date().toISOString(),
        unread_by: [otherParticipant],
      });

      return newMessage;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['messages']);
      queryClient.invalidateQueries(['conversations']);
      setMessage("");
      if (onMessageSent) {
        onMessageSent();
      }
    },
  });

  // Mark as read when opening
  useEffect(() => {
    const markAsRead = async () => {
      if (conversation.unread_by?.includes(currentUser.email)) {
        await base44.entities.Conversation.update(conversation.id, {
          unread_by: conversation.unread_by.filter(email => email !== currentUser.email),
        });
        queryClient.invalidateQueries(['conversations']);
      }
    };
    markAsRead();
  }, [conversation, currentUser.email]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (message.trim()) {
      sendMessageMutation.mutate(message.trim());
    }
  };

  const addEmoji = (emoji) => {
    setMessage(prev => prev + emoji);
    setShowEmoji(false);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="md:hidden"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center">
          <span className="text-white font-semibold">
            {otherParticipant.charAt(0).toUpperCase()}
          </span>
        </div>
        <div>
          <h3 className="font-semibold text-[#333333]">{otherParticipant.split('@')[0]}</h3>
          <p className="text-xs text-[#6B7280]">{otherParticipant}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-[#00C9A7] animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#6B7280]">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.sender_email === currentUser.email;
            return (
              <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div
                    className={`px-4 py-2 rounded-2xl ${
                      isOwn
                        ? 'bg-[#00C9A7] text-white rounded-br-sm'
                        : 'bg-gray-100 text-[#333333] rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                  </div>
                  <span className="text-xs text-[#6B7280] px-1">
                    {msg.timestamp ? format(new Date(msg.timestamp), 'h:mm a') : ''}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        {showEmoji && (
          <div className="mb-2 flex gap-2 flex-wrap">
            {EMOJI_LIST.map((emoji) => (
              <button
                key={emoji}
                onClick={() => addEmoji(emoji)}
                className="text-2xl hover:scale-110 transition-transform"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setShowEmoji(!showEmoji)}
          >
            <Smile className="w-5 h-5 text-[#6B7280]" />
          </Button>
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={!message.trim() || sendMessageMutation.isPending}
            className="bg-[#00C9A7] hover:bg-[#00B396]"
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}