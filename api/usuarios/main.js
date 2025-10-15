const router = require('express').Router();
const db = require('../../conexion');

const loginRouter = require('./login');

const { hashPass } = require('@damianegreco/hashpass');

router.use("/login", loginRouter);

router.get("/", function(req, res, next){
  const { busqueda } = req.query;
  
  let sql = "SELECT * FROM usuarios";
  let busquedaParcial = busqueda;

  if (busqueda){
    sql += " WHERE nombre like ?"
    busquedaParcial = `%${busqueda}%`;
  }

  db.query(sql, [busquedaParcial])
  .then(([usuarios]) => {
    res.json(usuarios);
  })
  .catch((error) => {
    console.error(error);
    res.status(500).send("Ocurrió un error");
  })
})

router.post("/", function(req, res, next){
  const {nombre, user, pass} = req.body;

  let sql = "INSERT INTO usuarios (nombre, user, pass)";
  sql += " VALUES (?, ?, ?)";

  const passHash = hashPass(pass);

  db.query(sql, [nombre, user, passHash])
  .then(() => {
    res.status(201).send("Guardado");
  })
  .catch((error) => {
    console.error(error);
    res.status(500).send("Ocurrió un error");
  })
})

router.put("/:usuario_id", function(req, res, next){
  const {usuario_id} = req.params;
  const {nombre, user, pass} = req.body;

  let sql = "UPDATE usuarios SET nombre = ?, user = ?, pass = ? WHERE id = ?";

  db.query(sql, [nombre, user, pass, usuario_id])
  .then(() => {
    res.status(201).send("Guardado");
  })
  .catch((error) => {
    console.error(error);
    res.status(500).send("Ocurrió un error");
  })
})

router.delete("/:usuario_id", function(req, res, next){
  const {usuario_id} = req.params;

  const sql = "DELETE FROM usuarios WHERE id = ?";

  db.query(sql, [usuario_id])
  .then(() => {
    res.status(200).send("eliminado");
  })
  .catch((error) => {
    console.error(error);
    res.status(500).send("Ocurrió un error");
  })
})

module.exports = router;