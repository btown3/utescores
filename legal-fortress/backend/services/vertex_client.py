import vertexai
from vertexai.preview.generative_models import GenerativeModel, ChatSession
from core.config import settings

class VertexClient:
    def __init__(self):
        vertexai.init(
            project=settings.PROJECT_ID,
            location=settings.REGION,
            encryption_spec_key_name=settings.VERTEX_AI_KEY_NAME
        )
        self.model = GenerativeModel("gemini-pro") # Using gemini-pro as 3-pro might not be available in all regions yet, easy to swap

    def get_chat_session(self, history=None) -> ChatSession:
        return self.model.start_chat(history=history or [])

    async def generate_content_stream(self, prompt: str, chat_session: ChatSession):
        responses = chat_session.send_message(prompt, stream=True)
        for response in responses:
            yield response.text
