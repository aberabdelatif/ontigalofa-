import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://piqglluepffjzomhuuod.supabase.co")
    SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpcWdsbHVlcGZmanpvbWh1dW9kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTY5ODksImV4cCI6MjA3NzkzMjk4OX0.sor5lDUNhI_hnbtuuWDqEZu0XBhYQC4dLnlerHl6xBk")
    SECRET_KEY = os.environ.get("SECRET_KEY", "ontigalofa-secret-key")