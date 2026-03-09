import mongoose, {Schema, Document, PopulatedDoc, Types} from 'mongoose'
import Task, { ITask } from './Task'
import { IUser } from './User'
import Note from './Note'

export interface IProject extends Document { //Type de TS - al agregar Document se heredan todas las propiedades y el tipado de mongoose
    projectName: string
    clientName: string
    description: string
    tasks: PopulatedDoc<ITask & Document>[] // PopulatedDoc sirve para poder realizar el cruce de información de los modelos sin que TS lo tome como si fueran arreglos
    manager: PopulatedDoc<IUser & Document>
    team: PopulatedDoc<IUser & Document>[]
}

const ProjectSchema: Schema = new Schema({ //Tabla por mogoose
    projectName: {
        type: String,
        required: true,
        trim: true
    },
    clientName: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    tasks: [
        {
            type: Types.ObjectId,
            ref: 'Task' //Forma en la que se hace referencia al modelo de tareas
        }
    ],
    manager: {
        type: Types.ObjectId,
        ref: 'User'
    },
    team: [
        {
            type: Types.ObjectId,
            ref: 'User'
        }
    ]
}, { timestamps: true }) //timestamps activa el registro y la ultima ctualización de los registros

// Middleware
ProjectSchema.pre('deleteOne', {document: true}, async function() {
    const projectId = this._id
    if(!projectId) return

    const tasks = await Task.find({ project: projectId })//Se obtienen todas las tareas que pertenecen al proyecto que se va a eliminar
    for(const task of tasks) {//Se iteran sobre cada tarea
        await Note.deleteMany({ task: task.id})//Y se eliminan las notas que pertenencen a dicha tarea
    }

    await Task.deleteMany({project: projectId})//Despues se eliminan las tareas que pertenecen al projecto
})

const Project = mongoose.model<IProject>('Project', ProjectSchema) //Se le define el type para que cada que se ahaga referencia a Project tenga el tipado
export default Project