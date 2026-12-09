import os
from typing import List
from urllib.parse import urlparse
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    ENV: str = "development"
    DEBUG: bool = True

    # MySQL Settings
    DB_HOST: str = "localhost"
    DB_PORT: int = 3306
    DB_USER: str = "root"
    DB_PASSWORD: str = "1234"
    DB_NAME: str = "learnmate_db"
    DATABASE_URL: str = "mysql+pymysql://root:1234@localhost:3306/learnmate_db"

    # Security & JWT
    JWT_SECRET: str = "learnmate_ai_jwt_secret_key_change_in_production_99882233"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day

    # CORS
    CORS_ORIGINS: str = (
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000"
    )

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def effective_host(self) -> str:
        try:
            parsed = urlparse(self.DATABASE_URL)
            if parsed.hostname:
                return parsed.hostname
        except Exception:
            pass
        return self.DB_HOST or "localhost"

    @property
    def effective_port(self) -> int:
        try:
            parsed = urlparse(self.DATABASE_URL)
            if parsed.port:
                return parsed.port
        except Exception:
            pass
        return 3306

    @property
    def effective_user(self) -> str:
        try:
            parsed = urlparse(self.DATABASE_URL)
            if parsed.username:
                return parsed.username
        except Exception:
            pass
        return self.DB_USER or "root"

    @property
    def effective_password(self) -> str:
        try:
            parsed = urlparse(self.DATABASE_URL)
            if parsed.password:
                return parsed.password
        except Exception:
            pass
        return self.DB_PASSWORD or ""

    @property
    def effective_db_name(self) -> str:
        try:
            parsed = urlparse(self.DATABASE_URL)
            path = parsed.path.lstrip("/")
            if path:
                return path
        except Exception:
            pass
        return self.DB_NAME or "learnmate_db"

    class Config:
        env_file = (
            os.path.join(
                os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
                ".env",
            ),
            ".env",
        )
        env_file_encoding = "utf-8"
        extra = "allow"


settings = Settings()
