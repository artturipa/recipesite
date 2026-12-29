// The private repository deletes comments and collects the daily summary. GitHub Actions proves
// with a short-lived signed token which repository is calling, so no password is needed.
import { createRemoteJWKSet, jwtVerify } from "jose";

const ISSUER = "https://token.actions.githubusercontent.com";
const AUDIENCE = "https://www.lihaajaperunaa.net";
const REPOSITORY = "artturipa/recipe-inbox";
const OWNER_ID = "38935952"; // stays the same even if someone else later takes the user name

const githubKeys = createRemoteJWKSet(new URL(`${ISSUER}/.well-known/jwks`));

export async function isInbox(req, keys = githubKeys) {
  const token = req.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ["RS256"],
      requiredClaims: ["exp"],
    });
    return (
      payload.repository === REPOSITORY &&
      payload.repository_owner_id === OWNER_ID &&
      payload.ref === "refs/heads/main"
    );
  } catch (error) {
    console.warn(`[comments] token refused: ${error.code || error.message}`);
    return false;
  }
}
