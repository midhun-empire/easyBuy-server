export interface IEventPublisher {
    publish<T extends object>(eventName: string, payload: T ): Promise<void>;
}