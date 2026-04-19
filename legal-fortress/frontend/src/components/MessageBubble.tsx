import React from 'react';
import { Message } from '../hooks/useChatStream';
import { Typewriter } from './Typewriter';

interface MessageBubbleProps {
    message: Message;
}

import { User, Bot } from 'lucide-react';

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
    const isUser = message.role === 'user';

    return (
        <div className={`flex gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'} group`}>
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isUser ? 'bg-gray-700' : 'bg-gradient-to-br from-blue-500 to-purple-600'
                }`}>
                {isUser ? <User size={16} /> : <Bot size={16} />}
            </div>

            {/* Message Content */}
            <div className={`max-w-[85%] leading-relaxed ${isUser
                    ? 'bg-[#2a2b2d] px-5 py-3 rounded-3xl rounded-tr-sm'
                    : 'pt-1' // Model messages have no background, just text
                }`}>
                {isUser ? (
                    message.content
                ) : (
                    <div className="prose prose-invert max-w-none">
                        <Typewriter text={message.content} speed={5} />
                    </div>
                )}
            </div>
        </div>
    );
};
