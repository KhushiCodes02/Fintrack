class ApiResponse {
  constructor(statusCode, message, data = null) {
    this.success = statusCode >= 200 && statusCode < 300;
    this.message = message;
    this.data = data;
    this.statusCode = statusCode;
  }

  static success(message, data = null, statusCode = 200) {
    return new ApiResponse(statusCode, message, data);
  }

  static created(message, data = null) {
    return new ApiResponse(201, message, data);
  }

  static paginated(data, total, page, limit) {
    return {
      success: true,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  }

  send(res) {
    const body = { success: this.success, message: this.message };
    if (this.data !== null) body.data = this.data;
    return res.status(this.statusCode).json(body);
  }
}

module.exports = ApiResponse;
