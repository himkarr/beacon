from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # --- Groq (free tier, Llama / Mixtral / DeepSeek) ---
    groq_api_key: str = ""
    groq_model: str = "llama-3.1-8b-instant"
    groq_max_tokens: int = 8192

    # --- Auth ---
    jwt_secret: str = "dev-only-secret-change-me-before-deploying"
    jwt_expire_days: int = 7

    # --- Demo ---
    seed_demo_account: bool = True


settings = Settings()
