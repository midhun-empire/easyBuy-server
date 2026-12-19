export interface Session {
    id: string;
    accountId: string;
    expiresAt: Date;
}

export interface CreatedSession {
    session: Session;
    refreshToken: string;
}

export interface ISessionService {
    create( accountId: string ): Promise<CreatedSession>;

    findByRefreshToken( refreshToken: string): Promise<Session | null>;

    rotate(refreshToken: string ): Promise<CreatedSession | null>;

    revoke(sessionId: string ): Promise<void>;

    revokeAll(  accountId: string  ): Promise<void>;
}