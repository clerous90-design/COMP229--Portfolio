const controller = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/authJwt');

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Authorization, Origin, Content-Type, Accept"
    );
    next();
  });

  if (controller.signup) {
    app.post('/api/auth/signup', controller.signup);
  }
  app.post('/api/auth/signin', controller.signin);
  app.post('/api/auth/signout', controller.signout);

  app.get('/api/auth/me', verifyToken, controller.getMe);
  app.patch('/api/auth/profile', verifyToken, controller.updateProfile);
  app.patch('/api/auth/password', verifyToken, controller.changePassword);
};