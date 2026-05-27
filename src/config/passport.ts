import passport from "passport";
import {
  Strategy as GooleStrategy,
  Profile,
  VerifyCallback,
} from "passport-google-oauth20";
import { envVars } from "./env";
import { User } from "../modules/user/user.model";
import { Role } from "../modules/user/user.interface";
import { Strategy as localStrategy } from "passport-local";
import bcryptjs from "bcryptjs";

passport.use(
  new localStrategy(
    {
      usernameField: "email",
      passwordField: "password",
    },
    async (email: string, password: string, done: any) => {
      try {
        const isUserExists = await User.findOne({ email });

        if (!isUserExists) {
          return done(null, false, { message: "User Does not Exist" });
        }

        const isGoogleAuthenticated = isUserExists?.auths?.some(
          (providerobject) => providerobject.provider === "google",
        );

        if (isGoogleAuthenticated) {
          return done(null, false, {
            message: "You have authenticated through google. Please login with google.",
          });
        }

        const isPasswordMatch = await bcryptjs.compare(
          password,
          isUserExists?.password as string,
        );

        if (!isPasswordMatch) {
          return done(null, false, { message: "Incorrect Password" });
        }

        return done(null, isUserExists);
      } catch (error) {
        return done(error);
      }
    },
  ),
);

// passport.use(
//   new GooleStrategy(
//     {
//       clientID: envVars.GOOGLE_CLIENT_ID,
//       clientSecret: envVars.GOOGLE_CLIENT_SECRET,
//       callbackURL: envVars.GOOGLE_CALLBACK_URL,
//     },
//     async (
//       accessToken: string,
//       refreshToken: string,
//       profile: Profile,
//       done: VerifyCallback,
//     ) => {
//       try {
//         const email = profile.emails?.[0].value;

//         if (!email) {
//           return done(null, false, { message: "Email Not found" });
//         }

//         let user = await User.findOne({ email });
//         if (!user) {
//           user = await User.create({
//             email,
//             name: profile.displayName,
//             picture: profile.photos?.[0].value,
//             role: Role.USER,
//             isVerified: true,
//             auths: [
//               {
//                 provider: "google",
//                 providerID: profile.id,
//               },
//             ],
//           });
//         }

//         return done(null, user);
//       } catch (err) {
//         console.log("Goole Strategy Error", err);
//         return done(err);
//       }
//     },
//   ),
// );

passport.serializeUser((user: any, done: (err: any, id: unknown) => void) => {
  done(null, user._id);
});

passport.deserializeUser(async (id: string, done: any) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    console.log(error);
    done(error);
  }
});
