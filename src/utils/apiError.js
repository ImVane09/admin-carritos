const DEFAULT_ERROR_MESSAGE = "Ocurrió un error inesperado.";

/**
 * Laravel puts validation (422) details in `errors` keyed by field, so the first entry
 * is the most specific message available when `error`/`message` are generic.
 */
function getFirstValidationMessage(validationErrors) {
  if (!validationErrors || typeof validationErrors !== "object") return null;
  const [firstFieldMessages] = Object.values(validationErrors);
  return Array.isArray(firstFieldMessages) ? firstFieldMessages[0] : firstFieldMessages || null;
}

export function getApiErrorMessage(error, fallbackMessage = DEFAULT_ERROR_MESSAGE) {
  const responseData = error?.response?.data;
  return (
    responseData?.error ||
    getFirstValidationMessage(responseData?.errors) ||
    responseData?.message ||
    fallbackMessage
  );
}
