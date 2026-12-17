'use strict';

// Лише приймання заявок: стандартних маршрутів немає, тому прочитати заявки через API не можна.
module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/applications',
      handler: 'application.submit',
      config: { auth: false, middlewares: ['global::form-limit'] },
    },
  ],
};
