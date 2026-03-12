import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type MobileNumber = string;
export interface UserProfile {
    name: string;
    mobileNumber: MobileNumber;
}
export type SessionToken = string;
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getProfile(token: SessionToken): Promise<{
        name: string;
        mobileNumber: MobileNumber;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    login(mobileNumber: string, passwordHash: string): Promise<SessionToken>;
    logout(token: SessionToken): Promise<void>;
    register(name: string, mobileNumber: string, passwordHash: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
