import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage

# Load environment variables from .env file
load_dotenv()

# Initialize the LLM professionally
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.7,
    max_retries=2
)

async def generate_syllabus(topic: str) -> str:
    """
    A basic LangChain function to test the connection.
    Later, this will hold your complex roadmap generation logic.
    """
    prompt = f"Create a very brief, 3-bullet point syllabus for learning: {topic}"
    
    # Invoke the LangChain model
    response = await llm.ainvoke([HumanMessage(content=prompt)])
    
    return response.content