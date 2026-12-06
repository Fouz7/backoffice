export interface LoginAccount {
  readonly username: string;
  readonly password: string;
  readonly displayName: string;
  readonly role: string;
}

export interface LoginUser {
  readonly username: string;
  readonly displayName: string;
  readonly role: string;
}

export interface LoginCredentials {
  readonly username: string;
  readonly password: string;
}

export interface LoginState {
  readonly accounts: readonly LoginAccount[];
  readonly user: LoginUser | null;
  readonly loading: boolean;
  readonly error: string | null;
}
