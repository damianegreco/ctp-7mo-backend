const router = require('express').Router();
const db = require('../../conexion');
const path = require('path');
const fs = require("fs");

const fileUpload = require("express-fileupload");

const directorio = path.join(__dirname, "..", "..", "archivos");

router.get("/archivo", function(req, res, next){
  const {nombre} = req.query;

  const filepath = path.join(directorio, nombre);

  if (!fs.existsSync(filepath)){
    console.error("No existe");
    return res.status(404).send("Archivo no existe");
  }

  res.sendFile(filepath);
})

router.post("/archivo", fileUpload(), function(req, res, next){
  if (!req.files || !req.files.archivo){
    console.error("No hay archivo");
    return res.status(403).send("No hay archivo");
  }
  const { archivo } = req.files;
  
  //Validar extension (tipo de archivo)
  const extension = path.extname(archivo.name)

  if (extension !== ".pdf"){
    console.error("Archivo no permitido");
    return res.status(403).send("Archivo no permitido");
  }

  const filepath = path.join(directorio, archivo.name);

  archivo.mv(filepath, function(error){ 
    if (error) {
      console.error(error);
      return res.status(500).send("Ocurrió un error");
    }
    res.status(201).send("Guardado");
  })
})

router.get("/", function(req, res, next){
  const { busqueda } = req.query;

  const user = req.user;

  console.log({user});
  
  
  let sql = "SELECT * FROM alumnos";
  let busquedaParcial = busqueda;

  if (busqueda){
    sql += " WHERE apellidos like ?"
    busquedaParcial = `%${busqueda}%`;
  }

  db.query(sql, [busquedaParcial])
  .then(([alumnos]) => {
    res.json(alumnos);
  })
  .catch((error) => {
    console.error(error);
    res.status(500).send("Ocurrió un error");
  })
})

router.post("/", function(req, res, next){
  const {documento, apellidos, nombres} = req.body;

  let sql = "INSERT INTO alumnos (documento, apellidos, nombres)";
  sql += " VALUES (?, ?, ?)";

  db.query(sql, [documento, apellidos, nombres])
  .then(() => {
    res.status(201).send("Guardado");
  })
  .catch((error) => {
    console.error(error);
    res.status(500).send("Ocurrió un error");
  })
})

router.put("/:alumno_id", function(req, res, next){
  const {alumno_id} = req.params;
  const {documento, apellidos, nombres} = req.body;

  let sql = "UPDATE usuarios SET documento = ?, apellidos = ?, nombres = ?";
  sql += " WHERE id = ?";

  db.query(sql, [documento, apellidos, nombres, alumno_id])
  .then(() => {
    res.status(201).send("Guardado");
  })
  .catch((error) => {
    console.error(error);
    res.status(500).send("Ocurrió un error");
  })
})

router.delete("/:alumno_id", function(req, res, next){
  const {alumno_id} = req.params;

  const sql = "DELETE FROM alumnos WHERE id = ?";

  db.query(sql, [alumno_id])
  .then(() => {
    res.status(200).send("eliminado");
  })
  .catch((error) => {
    console.error(error);
    res.status(500).send("Ocurrió un error");
  })
})

module.exports = router;