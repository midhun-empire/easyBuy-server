import { container } from "tsyringe";

import { TOKENS } from "./tokens";

// Repository interface

import type { IAccountRepository } from "../domain/repositories/IAccountRepository";
import type { IAdminAccountRepository } from "../domain/repositories/IAdminAccountRepository";
import { AdminAccountRepository } from "../infrastructure/repositories/AdminAccountRepository";
import type { IAdminCustomerRepository } from "../domain/repositories/IAdminCustomerRepository";
import { AdminCustomerRepository } from "../infrastructure/repositories/AdminCustomerRepository";

// Service interfaces

import type { IHashService } from "../application/services/IHashService";

import type { ITokenService } from "../application/services/ITokenService";

import type { IOtpService } from "../application/services/IOtpService";

import type { IEmailService } from "../application/services/IEmailService";

import type { ISessionService } from "../application/services/ISessionService";

import type { IEventPublisher } from "../application/services/IEventPublisher";

// Infrastructure implementations

import { AccountRepository } from "../infrastructure/repositories/AccountRepository";

import { HashService } from "../infrastructure/services/HashService";

import { TokenService } from "../infrastructure/services/TokenService";

import { OtpService } from "../infrastructure/services/OtpService";

import { EmailService } from "../infrastructure/services/EmailService";

import { SessionService } from "../infrastructure/services/SessionService";

import { RabbitMQPublisher } from "../infrastructure/messaging/RabbitMQPublisher";

import type { IContactChangeService } from "../application/services/IContactChangeService";

import { RedisContactChangeService } from "../infrastructure/services/RedisContactChangeService";

// Repository registration

container.registerSingleton<IAccountRepository>(
  TOKENS.AccountRepository,
  AccountRepository,
);

container.registerSingleton<IAdminAccountRepository>(
  TOKENS.AdminAccountRepository,

  AdminAccountRepository,
);


container.registerSingleton<IAdminCustomerRepository>(
    TOKENS.AdminCustomerRepository,
    AdminCustomerRepository
)

// Service registrations

container.registerSingleton<IHashService>(TOKENS.HashService, HashService);

container.registerSingleton<ITokenService>(TOKENS.TokenService, TokenService);

container.registerSingleton<IOtpService>(TOKENS.OtpService, OtpService);

container.registerSingleton<IEmailService>(TOKENS.EmailService, EmailService);

container.registerSingleton<ISessionService>(
  TOKENS.SessionService,
  SessionService,
);

container.registerSingleton<IContactChangeService>(
  TOKENS.ContactChangeService,
  RedisContactChangeService,
);

// RabbitMQ registration

const rabbitMQPublisher = new RabbitMQPublisher();

container.registerInstance<IEventPublisher>(
  TOKENS.EventPublisher,
  rabbitMQPublisher,
);

export { container, rabbitMQPublisher };
