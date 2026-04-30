import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Config } from "./config.js";

export default function configurePassport() {
  const { google } = Config;
  const { clientId, clientSecret, callbackUrl } = google;
  if (clientId?.length === 0 || clientSecret?.length === 0 || callbackUrl?.length === 0) {
    console.warn("Google OAuth credentials are missing. Configure them before using Google login.");
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: clientId || "missing-google-client-id",
        clientSecret: clientSecret || "missing-google-client-secret",
        callbackURL: callbackUrl || "http://localhost:5000/api/auth/google/callback",
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) return done(new Error("Google profile did not include an email"));
          return done(null, profile);
        } catch (error) {
          return done(error);
        }
      }
    )
  );
}
