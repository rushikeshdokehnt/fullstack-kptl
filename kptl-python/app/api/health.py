
import logging

from fastapi import APIRouter

from app.core.config import settings
from app.schemas.response import ApiResponse


logger = logging.getLogger(__name__)

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    response_model=ApiResponse[dict]
)
def health_check():

    logger.info("Health check requested")

    return ApiResponse(
        success=True,
        message="Service is healthy",
        data={
            "status": "UP",
            "service": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "environment": settings.APP_ENV
        }
    )
