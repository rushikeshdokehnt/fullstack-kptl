
import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from app.core.exceptions import AppException
from app.schemas.response import ApiResponse


logger = logging.getLogger(__name__)


def register_exception_handlers(app: FastAPI):

    @app.exception_handler(AppException)
    async def application_exception_handler(
        request: Request,
        exc: AppException
    ):
        logger.warning(
            "%s: %s", exc.error_code, exc.message
        )

        response = ApiResponse(
            success=False,
            message=exc.message,
            error_code=exc.error_code
        )

        return JSONResponse(
            status_code=exc.status_code,
            content=response.model_dump()
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request,
        exc: RequestValidationError
    ):
        logger.warning(
            "Invalid request: %s", request.url.path
        )

        response = ApiResponse(
            success=False,
            message="Invalid request data",
            error_code="VALIDATION_ERROR",
            data=[
                {
                    "field": ".".join(
                        str(part) for part in error["loc"]
                    ),
                    "message": error["msg"]
                }
                for error in exc.errors()
            ]
        )

        return JSONResponse(
            status_code=422,
            content=response.model_dump()
        )

    @app.exception_handler(HTTPException)
    async def http_exception_handler(
        request: Request,
        exc: HTTPException
    ):
        response = ApiResponse(
            success=False,
            message=str(exc.detail),
            error_code=f"HTTP_{exc.status_code}"
        )

        return JSONResponse(
            status_code=exc.status_code,
            content=response.model_dump(),
            headers=exc.headers
        )

    @app.exception_handler(Exception)
    async def global_exception_handler(
        request: Request,
        exc: Exception
    ):
        logger.error(
            "Unexpected error at %s",
            request.url.path,
            exc_info=exc
        )

        response = ApiResponse(
            success=False,
            message="Internal server error",
            error_code="INTERNAL_SERVER_ERROR"
        )

        return JSONResponse(
            status_code=500,
            content=response.model_dump()
        )
