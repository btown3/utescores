export const sendMessage = async (messages: { role: string; content: string }[]) => {
    const response = await fetch('/api/v1/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
        throw new Error('Failed to send message');
    }

    return response.body;
};
