import React, { useEffect, useState } from 'react';

interface TypewriterProps {
    text: string;
    speed?: number;
}

export const Typewriter: React.FC<TypewriterProps> = ({ text, speed = 10 }) => {
    const [displayedText, setDisplayedText] = useState('');

    useEffect(() => {
        let index = 0;
        // If text is much longer than displayed, jump to it (for streaming updates)
        // This is a simplified version; for true streaming, we often just render the text as is if it's updating live.
        // But for a "typewriter" feel on static text or slow stream, we can animate.
        // For this specific requirement "streaming effect", usually simply rendering the streaming chunks IS the effect.
        // However, to enforce a "typewriter" feel even if chunks come in large blocks:

        if (text.length <= displayedText.length) {
            setDisplayedText(text);
            return;
        }

        const interval = setInterval(() => {
            setDisplayedText((prev) => {
                if (prev.length < text.length) {
                    return text.slice(0, prev.length + 1);
                }
                clearInterval(interval);
                return prev;
            });
        }, speed);

        return () => clearInterval(interval);
    }, [text, speed]);

    return <span>{displayedText}</span>;
};
