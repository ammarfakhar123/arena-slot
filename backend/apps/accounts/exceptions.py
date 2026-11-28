from rest_framework.views import exception_handler


def arenaslot_exception_handler(exc, context):
    """Wrap DRF errors in a consistent JSON structure without leaking internals."""
    response = exception_handler(exc, context)
    if response is not None:
        detail = response.data
        message = "Request validation failed."
        if isinstance(detail, dict) and "detail" in detail:
            message = str(detail["detail"])
        elif isinstance(detail, list) and detail:
            message = str(detail[0])
        response.data = {
            "success": False,
            "message": message,
            "errors": detail,
            "status_code": response.status_code,
        }
    return response
