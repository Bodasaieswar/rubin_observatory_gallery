from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:postgres@db:5432/gallery"
    secret_key: str = "Vera_C_Rubin_Observatory"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24

    # default admin - override via env vars in production
    admin_username: str = "admin"
    admin_password: str = "admin123"

    upload_dir: str = "/app/uploads"

settings = Settings()
