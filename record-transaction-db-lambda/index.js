export const handler = async (event) => {
  // Dummy response
  const response = {
    statusCode: 200,
    body: JSON.stringify('Transaction recorded!'),
  };
  return response;
};
