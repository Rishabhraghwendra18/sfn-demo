export const handler = async (event) => {
  // Dummy check
  const response = {
    statusCode: 200,
    body: JSON.stringify('Checked Idempotency!'),
  };
  return response;
};
