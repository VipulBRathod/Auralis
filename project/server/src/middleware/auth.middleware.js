import { authenticationError } from "../utils/errors.js";
import { parseCookies, SESSION_COOKIE_NAME } from "../utils/cookies.js";

export function createRequireAuth(authService) {
  return async function requireAuth(request, _response, next) {
    try {
      const cookies = parseCookies(request.headers.cookie);
      const user = await authService.getUserFromSession(
        cookies[SESSION_COOKIE_NAME],
      );
      if (!user) {
        throw authenticationError();
      }
      request.user = user;
      next();
    } catch (error) {
      next(error);
    }
  };
}
