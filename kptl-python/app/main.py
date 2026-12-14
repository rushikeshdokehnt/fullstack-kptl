
import logging

from fastapi import FastAPI

from app.core.config import settings
from app.core.logging_config import setup_logging
from app.core.exception_handlers import (
    register_exception_handlers
)
from app.api.router import api_router
from app.schemas.response import ApiResponse


setup_logging()

logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered prediction, gang allocation and planning",
    debug=settings.DEBUG
)

register_exception_handlers(app)

app.include_router(
    api_router,
    prefix="/api/v1"
)

logger.info("KPTL Intelligence Engine initialized")


@app.get("/", tags=["Root"])
def root():
    return ApiResponse(
        success=True,
        message=f"{settings.APP_NAME} is running"
    )
