import type {
  CustomerAccountDTO,
  CustomerListFilterDTO,
  CustomerListResponseDTO,
  CustomerStatisticsDTO,
  BlockCustomerDTO,
  UnblockCustomerDTO,
} from "../dto/adminCustomerDto";

export interface IAdminCustomerClient {
  listCustomers(
    filter: CustomerListFilterDTO,
    accessToken: string,
  ): Promise<CustomerListResponseDTO>;

  getCustomer(
    accountId: string,
    accessToken: string,
  ): Promise<CustomerAccountDTO>;

  getStatistics(accessToken: string): Promise<CustomerStatisticsDTO>;

  blockCustomer(dto: BlockCustomerDTO): Promise<CustomerAccountDTO>;

  unblockCustomer(dto: UnblockCustomerDTO): Promise<CustomerAccountDTO>;
}
