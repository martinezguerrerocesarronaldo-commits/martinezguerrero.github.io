require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
// Conexión a MySQL de Railway
const pool = mysql.createPool({
  host: process.env.MYSQLHOST,
  user: process.env.MYSQLUSER,
  password: process.env.MYSQLPASSWORD,
  database: process.env.MYSQLDATABASE,
  port: process.env.MYSQLPORT,
});

// Registrar usuario
app.post("/registro", async (req, res) => {
  try {
    const { nombre, correo, contrasena } = req.body;

    if (!nombre || !correo || !contrasena) {
      return res.status(400).json({
        mensaje: "Completa todos los campos"
      });
    }

    // Verificar si el correo ya existe
    const [existe] = await pool.query(
      "SELECT id FROM usuarios WHERE correo = ?",
      [correo]
    );

    if (existe.length > 0) {
      return res.status(400).json({
        mensaje: "El correo ya está registrado"
      });
    }

    // Encriptar contraseña
    const hash = await bcrypt.hash(contrasena, 10);

    // Guardar usuario
    await pool.query(
  "INSERT INTO usuarios (nombre, correo, password) VALUES (?, ?, ?)",
  [nombre, correo, hash]
);

    res.json({
      mensaje: "Usuario registrado correctamente"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error del servidor"
    });
  }
});

// Abrir el registro por defecto
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "registro.html"));
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Servidor iniciado en el puerto ${PORT}`);

  // Iniciar sesión
app.post("/login", async (req, res) => {
  try {
    const { correo, password } = req.body;

    const [usuarios] = await pool.query(
      "SELECT * FROM usuarios WHERE correo = ?",
      [correo]
    );

    if (usuarios.length === 0) {
      return res.status(400).json({
        mensaje: "Correo o contraseña incorrectos"
      });
    }

    const usuario = usuarios[0];

    const coincide = await bcrypt.compare(password, usuario.password);

    if (!coincide) {
      return res.status(400).json({
        mensaje: "Correo o contraseña incorrectos"
      });
    }

    res.json({
      mensaje: "Sesión iniciada correctamente"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error del servidor"
    });
  }
});
});