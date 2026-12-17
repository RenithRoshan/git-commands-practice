import {
  InitiateGatewayPaymentRequest,
  PaymentTransactionDto,
  StatusFlagDto,
} from "@/types/PaymentDto";
import {
  cancelGatewayPayment,
  cancelGatewayPaymentOnUnload,
  getGatewayPaymentStatus,
  initiateGatewayPayment,
} from "./clientApi";

export class PaymentService {
  static async initiateGatewayPayment(
    request: InitiateGatewayPaymentRequest,
  ): Promise<PaymentTransactionDto> {
    try {
      console.log("PaymentService -> initiateGatewayPayment()", request);

      return await initiateGatewayPayment(request);
    } catch (error) {
      console.error("PaymentService -> initiateGatewayPayment() failed:", error);
      throw error;
    }
  }

  static async getGatewayPaymentStatus(
    paymentRequestId: string,
  ): Promise<PaymentTransactionDto> {
    try {
      return await getGatewayPaymentStatus(paymentRequestId);
    } catch (error) {
      console.error("PaymentService -> getGatewayPaymentStatus() failed:", error);
      throw error;
    }
  }

  /*
    createCashfreeOrder / verifyCashfreeOrder lived here, against Cashfree's own endpoints.
    Both are gone server-side: initiateGatewayPayment with mode "ORDER" returns the same
    payment session in its `checkout` block, and getGatewayPaymentStatus runs the same Get
    Order re-check. Nothing in the app called either wrapper.
  */

  static async cancelGatewayPayment(
    paymentRequestId: string,
  ): Promise<StatusFlagDto> {
    try {
      return await cancelGatewayPayment(paymentRequestId);
    } catch (error) {
      console.error("PaymentService -> cancelGatewayPayment() failed:", error);
      throw error;
    }
  }

  /**
   * Releases the slot for a customer who closed the tab or the browser.
   *
   * Deliberately not async and deliberately silent: it is called while the page is being torn
   * down, so there is nothing left to await a result or show an error to. See
   * [cancelGatewayPaymentOnUnload] for why an ordinary fetch cannot do this job.
   */
  static cancelGatewayPaymentOnUnload(paymentRequestId: string): void {
    cancelGatewayPaymentOnUnload(paymentRequestId);
  }
}
