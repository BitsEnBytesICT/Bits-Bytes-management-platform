import { decrypt, encrypt } from "../../common/encryptorDecryptor";
import { ErrorCodes } from "../../types/error/ErrorCodes";
import IError from "../../types/error/IError";
import AccountService from "../accounts/accounts.service";
import jwt from "jsonwebtoken";
import AuthDAO from "./auth.dao";

export const FIFTEEN_MINUES_IN_SECONDS = 900;

export default class AuthService {
    private accountService: AccountService = new AccountService();

    dao: AuthDAO;
    
    constructor() {
        this.dao = new AuthDAO();
    }

    login = async (username: string, password: string): Promise<[string, number]> => {
        if (!username || !password) throw {
            date: new Date(),
            errorMSG: new Error("gebruikersnaam of wachtwoord mist"),
            code: ErrorCodes.InvalidData
        } satisfies IError

        const account = await this.accountService.findOne(["username", username]);

        if (!account || decrypt<string>(account.password) !== password)  throw {
            date: new Date(),
            errorMSG: new Error("login gegevens zijn niet juist."),
            code: ErrorCodes.invalidCredentials
        } satisfies IError

        const expTime = Date.now() + 30 * 24 * 60 * 60 * 1000;
        
        return [ 
                jwt.sign(
                    { username: encrypt(username), cookieExp: encrypt(expTime) },
                    String(process.env.JWT_SECRET),
                    { expiresIn: FIFTEEN_MINUES_IN_SECONDS },
                ),
            30 * 24 * 60 * 60 * 1000]
    }

    verify = async (token: string, apikey?: string) => {
        try {
            let userName: string;
            if (!apikey){
                const payload = jwt.verify(token, String(process.env.JWT_SECRET));
                userName = !(typeof payload === "string") && "username" in payload ? payload.username : payload;
                userName = decrypt<string>(userName);
                const account = await this.accountService.findOne(["username", userName]);
                if (!account) throw {
                    date: new Date(),
                    errorMSG: new Error("token is invalid"),
                    code: ErrorCodes.invalidCredentials
                } satisfies IError
            }
            else {
                const key = (await this.dao.listApiKeys()).find((k) => k.apikey === apikey);
                if (!key) throw {
                    date: new Date(),
                    errorMSG: new Error("api key is invalid"),
                    code: ErrorCodes.invalidCredentials
                } satisfies IError
            }
            
        } catch (error) {
            throw {
                date: new Date(),
                errorMSG: new Error("token is invalid"),
                code: ErrorCodes.invalidCredentials
            } satisfies IError
        }
    }

    refresh = async (token: string): Promise<[string, number]> => {
        try {
            const payload = jwt.verify(token, String(process.env.JWT_SECRET), {ignoreExpiration: true});
            let userName: string = !(typeof payload === "string") && "username" in payload ? payload.username : payload;
            const cookieExp: string = !(typeof payload === "string") && "cookieExp" in payload ? payload.cookieExp : payload;
            userName = decrypt<string>(userName);

            const account = await this.accountService.findOne(["username", userName]);

            if (!account) throw {
                date: new Date(),
                errorMSG: new Error("token is invalid"),
                code: ErrorCodes.invalidCredentials
            } satisfies IError

            return [jwt.sign(
                { username: encrypt(account.username), cookieExp: cookieExp },
                String(process.env.JWT_SECRET),
                { expiresIn: FIFTEEN_MINUES_IN_SECONDS }
            ), decrypt<number>(cookieExp) - Date.now()]
        } catch (error) {
            throw {
                date: new Date(),
                errorMSG: new Error("token is invalid"),
                code: ErrorCodes.invalidCredentials
            } satisfies IError
        }
    }

    listApiKeys = async () => {
        return await this.dao.listApiKeys();
    }
}