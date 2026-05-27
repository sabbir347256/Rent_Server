import { IJwtPayload } from "../modules/utils/jwt";

declare global {
  namespace Express {
    interface Request {
      user: IJwtPayload;
    }
  }
}
