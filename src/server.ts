import express from 'express'
import dotenv from 'dotenv'
import { connectDB } from './config/db'
import authRoutes from "./routes/authRoutes" 
import projectRoutes from "./routes/projectRoutes" 
import cors from 'cors'
import { corsConfig } from './config/cors'
import morgan from 'morgan'

dotenv.config()//Habilita las variables de entorno

connectDB() //Hace la conexión a la base de datos

const app = express()  //Levanta la aplicación para responder a las solicitudes post, get etc.

app.use(cors(corsConfig)) //Permitir las conexiones de frontend

app.use(morgan('dev'))//Muestra la información de las consultas

app.use(express.json())//Habilita la lectura de los datos que se mandan en el body de tipo json(en las peticiones)

//Routes
app.use('/api/auth', authRoutes)
app.use('/api/projects', projectRoutes)//projectRoutes es un alias de la variable de router

export default app