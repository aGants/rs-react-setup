export const getErrorMessage = (err: unknown): string => {
  if (err instanceof TypeError) return 'Network error. Check your connection.';

  if (err instanceof Error) return err.message;

  return 'Something went wrong.';
};
