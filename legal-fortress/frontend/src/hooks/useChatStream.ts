import { useState, useCallback } from 'react';
import { sendMessage } from '../services/api';

export interface Message {
    role: 'user' | 'model';
    content: string;
}

export const useChatStream = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const send = useCallback(async (content: string) => {
        const userMessage: Message = { role: 'user', content };
        setMessages((prev) => [...prev, userMessage]);
        setIsLoading(true);

        try {
            const stream = await sendMessage([...messages, userMessage]);
            const reader = stream?.getReader();
            const decoder = new TextDecoder();

            if (!reader) return;

            setMessages((prev) => [...prev, { role: 'model', content: '' }]);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                setMessages((prev) => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage.role === 'model') {
                        lastMessage.content += chunk;
                    }
                    return newMessages;
                });
            }
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setIsLoading(false);
        }
    }, [messages]);

    return { messages, isLoading, send };
};
