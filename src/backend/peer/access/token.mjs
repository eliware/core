export default function validatePeerToken(token) {
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{32,512}$/u.test(token))
    throw new Error("Invalid Core peer token.");
  return token;
}
