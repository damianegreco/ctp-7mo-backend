const router = require('express').Router();

const middleware = require('./middleware');

const alumnosRouter = require('./alumnos/main');
const usuariosRouter = require('./usuarios/main');

router.use('/alumnos', middleware, alumnosRouter);
router.use('/usuarios', usuariosRouter);

router.get('/', function(req, res, next){
  res.send("Archivo principal de la API");
})

module.exports = router;