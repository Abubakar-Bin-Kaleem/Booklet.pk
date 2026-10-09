/** Auth cookie name — kept separate so edge middleware can import it
 *  without pulling in Node-only crypto/jwt dependencies. */
export const AUTH_COOKIE = "booklet_token";
