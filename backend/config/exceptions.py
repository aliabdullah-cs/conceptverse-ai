from rest_framework.views import exception_handler


def _first_message(data):
    if isinstance(data, dict):
        if "detail" in data:
            return str(data["detail"])
        for key, value in data.items():
            message = _first_message(value)
            if message:
                return f"{key}: {message}"
    if isinstance(data, (list, tuple)) and data:
        return _first_message(data[0])
    return str(data)


def api_exception_handler(exc, context):
    """Normalise API errors to {detail, errors?} for the React client."""

    response = exception_handler(exc, context)
    if response is None:
        return None

    data = response.data
    if isinstance(data, dict) and "detail" in data and len(data) == 1:
        return response

    message = _first_message(data) or "The request could not be completed."
    response.data = {"detail": message, "errors": data}
    return response
