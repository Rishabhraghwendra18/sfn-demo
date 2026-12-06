import { SFNClient, StartExecutionCommand } from "@aws-sdk/client-sfn";

const sfn = new SFNClient({});
const STATE_MACHINE_ARN = process.env.STATE_MACHINE_ARN;

const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/**
 * Triggered by API Gateway (POST /payments).
 * Body example: { "paymentId": "pay_123", "amount": 499.0, "currency": "INR", "customerId": "cus_42" }
 */
export const handler = async (event) => {
  let payment;
  try {
    payment = typeof event.body === "string" ? JSON.parse(event.body) : event.body;
  } catch {
    return json(400, { error: "Invalid JSON body" });
  }

  if (!payment?.paymentId || !payment?.amount || !payment?.currency) {
    return json(400, { error: "paymentId, amount and currency are required" });
  }

  try {
    const result = await sfn.send(
      new StartExecutionCommand({
        stateMachineArn: STATE_MACHINE_ARN,
        // Execution name doubles as an idempotency key: starting the same
        // name with the same input twice won't create a duplicate payment flow.
        name: `payment-${payment.paymentId}`.replace(/[^a-zA-Z0-9-_]/g, "_").slice(0, 80),
        input: JSON.stringify(payment),
      })
    );

    // 202 Accepted: the workflow runs asynchronously.
    return json(202, {
      message: "Payment workflow started",
      executionArn: result.executionArn,
      startDate: result.startDate,
    });
  } catch (err) {
    if (err.name === "ExecutionAlreadyExists") {
      return json(409, { error: "Payment already being processed", paymentId: payment.paymentId });
    }
    console.error("Failed to start execution", err);
    return json(500, { error: "Could not start payment workflow" });
  }
};