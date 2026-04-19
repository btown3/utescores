from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from schemas.chat import ChatRequest
from services.vertex_client import VertexClient

router = APIRouter()

@router.post("/chat")
async def chat(request: ChatRequest):
    client = VertexClient()
    chat_session = client.get_chat_session()
    
    # Convert last message to prompt
    prompt = request.messages[-1].content
    
    async def generate():
        async for chunk in client.generate_content_stream(prompt, chat_session):
            yield chunk

    return StreamingResponse(generate(), media_type="text/plain")
