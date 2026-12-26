import axios, { type AxiosRequestConfig } from "axios";

import { injectable } from "tsyringe";

import { env } from "../config/env";

import { AppError } from "../../domain/errors/AppError";

import type { IAdminCustomerClient } from "../../application/services/IAdminCustomerClient";

import type {
  CustomerAccountDTO,
  CustomerListFilterDTO,
  CustomerListResponseDTO,
  CustomerStatisticsDTO,
  BlockCustomerDTO,
  UnblockCustomerDTO,
} from "../../application/dto/adminCustomerDto";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

@injectable()
export class AdminCustomerHttpClient implements IAdminCustomerClient {
  private readonly http = axios.create({
    baseURL: env.AUTH_SERVICE_URL,

    timeout: 5000,

    maxRedirects: 0,

    headers: {
      "Content-Type": "application/json",
    },
  });

  private async request<T>(
    config: AxiosRequestConfig,
    accessToken: string,
  ): Promise<T> {
    try {
      const response = await this.http.request<ApiResponse<T>>({
        ...config,

        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (response.data?.success !== true || response.data.data === undefined) {
        throw new AppError(
          "Invalid response from Auth Service",
          "INVALID_SERVICE_RESPONSE",
          502,
        );
      }

      return response.data.data;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const data = error.response?.data;

        if (status && status >= 400 && status < 500) {
          throw new AppError(
            typeof data?.message === "string"
              ? data.message
              : "Customer management request failed",

            typeof data?.code === "string" ? data.code : "AUTH_SERVICE_ERROR",

            status,
          );
        }

        if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
          throw new AppError(
            "Auth Service timed out. Check account status before retrying.",
            "AUTH_SERVICE_TIMEOUT",
            504,
          );
        }
      }

      throw new AppError(
        "Auth Service is unavailable",
        "AUTH_SERVICE_UNAVAILABLE",
        503,
      );
    }
  }

  async listCustomers(
    filter: CustomerListFilterDTO,
    accessToken: string,
  ): Promise<CustomerListResponseDTO> {
    return this.request<CustomerListResponseDTO>(
      {
        method: "GET",
        url: "/internal/customers",
        params: filter,
      },
      accessToken,
    );
  }

  async getCustomer(
    accountId: string,
    accessToken: string,
  ): Promise<CustomerAccountDTO> {
    return this.request<CustomerAccountDTO>(
      {
        method: "GET",
        url: `/internal/customers/${encodeURIComponent(accountId)}`,
      },
      accessToken,
    );
  }

  async getStatistics(accessToken: string): Promise<CustomerStatisticsDTO> {
    return this.request<CustomerStatisticsDTO>(
      {
        method: "GET",
        url: "/internal/customers/statistics",
      },
      accessToken,
    );
  }

  async blockCustomer(dto: BlockCustomerDTO): Promise<CustomerAccountDTO> {
    return this.request<CustomerAccountDTO>(
      {
        method: "PATCH",
        url: `/internal/customers/${encodeURIComponent(dto.accountId)}/block`,

        data: {
          reason: dto.reason,
        },
      },
      dto.accessToken,
    );
  }

  async unblockCustomer(dto: UnblockCustomerDTO): Promise<CustomerAccountDTO> {
    return this.request<CustomerAccountDTO>(
      {
        method: "PATCH",
        url: `/internal/customers/${encodeURIComponent(dto.accountId)}/unblock`,
        data: {},
      },
      dto.accessToken,
    );
  }
}
