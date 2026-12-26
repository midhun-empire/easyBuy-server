export const TOKENS = {
  AccountRepository: Symbol("AccountRepository"),
  HashService: Symbol("HashService"),
  TokenService: Symbol("TokenService"),
  OtpService: Symbol("OtpService"),
  EmailService: Symbol("EmailService"),
  SessionService: Symbol("SessionService"),
  EventPublisher: Symbol("EventPublisher"),
  AdminAccountRepository: Symbol.for("AdminAccountRepository"),
  ContactChangeService: Symbol.for("ContactChangeService"),
  AdminCustomerRepository: Symbol.for("AdminCustomerRepository"),
} as const;
