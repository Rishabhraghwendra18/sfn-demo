export const handler = async (event) => {
  // Dummy payament status
  const response = {
    statusCode: 200,
    body: JSON.stringify('Payment status UNPAID!'),
  };
  return response;
};
