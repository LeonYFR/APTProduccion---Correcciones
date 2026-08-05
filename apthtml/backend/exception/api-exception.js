(function(global){
  class ApiException extends Error {
    constructor(message, status, data){
      super(message);
      this.name = 'ApiException';
      this.status = status;
      this.data = data;
    }
  }

  global.APT = global.APT || {};
  global.APT.exception = global.APT.exception || {};
  global.APT.exception.ApiException = ApiException;
})(window);
