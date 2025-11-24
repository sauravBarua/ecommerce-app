import jwt, { JwtPayload, Secret, SignOptions } from "jsonwebtoken";
import config from "../config";

const generateToken = (
  payload: Record<string, unknown>,
  secret: Secret,
  expiresIn: string
) => {
  const token = jwt.sign(payload, secret, {
    expiresIn,
  } as SignOptions);

  return token;
};

const verifyToken = (token: string, secret: Secret) => {
  return jwt.verify(token, secret) as JwtPayload;
};

const createPasswordResetToken = (payload: object) => {
  return jwt.sign(
    payload,
    config.jwt.jwt_secret as Secret,
    {
      expiresIn: config.jwt.reset_pass_token_expires_in,
    } as SignOptions
  );
};

export const jwtHelpers = {
  generateToken,
  verifyToken,
  createPasswordResetToken,
};
