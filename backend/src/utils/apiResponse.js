/**
 * Send a successful API response.
 */
const sendSuccess = (res, data = {}, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send a paginated API response.
 */
const sendPaginated = (res, data, pagination, message = 'Success') => {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination,
  });
};

/**
 * Send an error API response.
 */
const sendError = (res, message = 'An error occurred', statusCode = 500, errors = null) => {
  const response = { success: false, message };
  if (errors) response.errors = errors;
  return res.status(statusCode).json(response);
};

/**
 * Build a pagination object from query params.
 */
const buildPagination = (page, limit, total) => {
  const currentPage = parseInt(page, 10) || 1;
  const pageSize = Math.min(parseInt(limit, 10) || 20, 100); // Max 100 per page
  const totalPages = Math.ceil(total / pageSize);

  return {
    currentPage,
    pageSize,
    total,
    totalPages,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
  };
};

module.exports = { sendSuccess, sendPaginated, sendError, buildPagination };
