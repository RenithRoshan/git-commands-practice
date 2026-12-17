export enum AccountType {
  Savings = "Savings",
  Current = "Current",
}

export const AccountTypeLabelsWithAcc: Record<AccountType, string> = {
  [AccountType.Savings]: "Savings Account",
  [AccountType.Current]: "Current Account",
};