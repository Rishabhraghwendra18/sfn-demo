export const handler = async (event) => {
  // Dummy amount & currency check
  const response = {
    statusCode: 200,
    body: JSON.stringify('Amount & Currency check'),
  };
  return response;
};
