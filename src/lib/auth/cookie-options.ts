const env = process.env.NEXT_PUBLIC_ENV;

const getCookieDomain = () => {

  if (env === "production") return "qtick.biz";
  if (env === "qa") return ".qa.qtick.biz";
  return undefined;
};


export const accessTokenCookieName = env === 'production'
  ? 'access_token'
  : env === 'qa'
    ? 'qa_access_token'
    : 'dev_access_token';

export const tempAccessTokenCookieName = env === 'production'
  ? 'temp_access_token'
  : env === 'qa'
    ? 'qa_temp_access_token'
    : 'dev_temp_access_token';

export const refreshTokenCookieName = env === 'production'
  ? 'refresh_token'
  : env === 'qa'
    ? 'qa_refresh_token'
    : 'dev_refresh_token';

export const expiresInCookieName = env === 'production'
  ? 'expires_in'
  : env === 'qa'
    ? 'qa_expires_in'
    : 'dev_expires_in';

export const userSessionCookieName = env === 'production'
  ? 'user_session'
  : env === 'qa'
    ? 'qa_user_session'
    : 'dev_user_session';
    
export const deviceIdCookieName = env === 'production'
  ? 'device_id'
  : env === 'qa'
    ? 'qa_device_id'
    : 'dev_device_id';

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env === "production" || env === "qa",
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
  domain: getCookieDomain(),
} as const;


export const deleteOptions = {
  path: "/",
  domain: getCookieDomain(),
  maxAge: 0,
};
