import { Storage } from "@google-cloud/storage";
import { GoogleAuth } from "google-auth-library";

const storage: Storage = new Storage();
const auth: GoogleAuth = new GoogleAuth();

export { storage, auth };
