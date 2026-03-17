import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Medicine {
    id: bigint;
    takenToday: boolean;
    name: string;
    createdAt: Time;
    user: Principal;
    reminderTime: string;
}
export type Time = bigint;
export interface UserProfile {
    id: Principal;
    isPremium: boolean;
    voiceEnabled: boolean;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMedicine(name: string, reminderTime: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteMedicine(id: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMedicines(): Promise<Array<Medicine>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markTaken(id: bigint): Promise<void>;
    resetAll(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleVoice(): Promise<void>;
    upgradeToPremium(): Promise<void>;
}
