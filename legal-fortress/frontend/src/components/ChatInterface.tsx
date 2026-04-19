import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { useChatStream } from '../hooks/useChatStream';
import { MessageBubble } from './MessageBubble';

export const ChatInterface: React.FC = () => {
    const { messages, isLoading, send } = useChatStream();
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        send(input);
        setInput('');
    };

    return (
        <div className="flex flex-col h-screen bg-[#131314] text-gray-100 font-sans">
            {/* Minimal Header */}
            <header className="p-4 flex justify-between items-center fixed w-full top-0 z-10 bg-[#131314]/80 backdrop-blur-md">
                <div className="flex items-center gap-2">
                    <span className="text-xl font-medium bg-gradient-to-r from-[#4285f4] to-[#d96570] bg-clip-text text-transparent">
                        Legal Fortress
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">Gemini 3 Pro</span>
                </div>
            </header>

            {/* Chat Area */}
            <main className="flex-1 overflow-y-auto pt-20 pb-32 px-4">
                <div className="max-w-3xl mx-auto space-y-6">
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4 opacity-50">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 animate-pulse" />
                            <h2 className="text-2xl font-medium">How can I help you today?</h2>
                        </div>
                    )}

                    {messages.map((msg, idx) => (
                        <MessageBubble key={idx} message={msg} />
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </main>

            {/* Input Area */}
            <div className="fixed bottom-0 w-full bg-[#131314] pt-4 pb-6 px-4">
                <div className="max-w-3xl mx-auto">
                    <form
                        onSubmit={handleSubmit}
                        className="relative bg-[#1e1f20] rounded-full border border-gray-700 hover:border-gray-600 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/20 transition-all duration-200"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Enter a prompt here"
                            className="w-full bg-transparent text-gray-100 px-6 py-4 pr-14 rounded-full focus:outline-none placeholder-gray-500"
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            disabled={isLoading || !input.trim()}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Send size={20} />
                        </button>
                    </form>
                    <p className="text-center text-xs text-gray-500 mt-3">
                        Legal Fortress may display inaccurate info, including about people, so double-check its responses.
                    </p>
                </div>
            </div>
        </div>
    );
};
