"""Modular global exception handling for LearnMate AI FastAPI application.

Standardizes all error payloads to:
{
    "detail": "Human-readable error description",
    "status_code": 4xx / 5xx,
    "success": False
}
"""

from fastapi import FastAPI, Request, HTTPException, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError


def setup_exception_handlers(app: FastAPI) -> None:
    """Register all centralized exception handlers to the FastAPI app instance."""

    @app.exception_handler(HTTPException)
    async def http_exception_handler(request: Request, exc: HTTPException):
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.detail, "status_code": exc.status_code, "success": False},
            headers=getattr(exc, "headers", None),
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        error_messages = []
        for err in exc.errors():
            loc = " -> ".join(str(l) for l in err.get("loc", []))
            msg = err.get("msg", "Invalid value")
            error_messages.append(f"{loc}: {msg}")
        formatted_msg = "; ".join(error_messages)
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={
                "detail": formatted_msg,
                "errors": exc.errors(),
                "status_code": status.HTTP_422_UNPROCESSABLE_ENTITY,
                "success": False,
            },
        )

    @app.exception_handler(SQLAlchemyError)
    async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "detail": f"Database transaction error: {str(exc).splitlines()[0]}",
                "status_code": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "success": False,
            },
        )

    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "detail": f"An unexpected server error occurred: {str(exc)}",
                "status_code": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "success": False,
            },
        )
