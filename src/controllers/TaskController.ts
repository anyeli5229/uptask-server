import type { Request, Response } from "express"
import Task from "../models/Task"

export class TaskController {

    static createTask = async (req: Request, res: Response) => {
        try {
            const task = new Task(req.body)
            task.project = req.project._id
            req.project.tasks.push(task._id)
            await Promise.allSettled([task.save(), req.project.save()])
            res.send("Tarea creada corrrectamente")
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static getProjectTasks = async (req: Request, res: Response) => {
        try {
            const tasks = await Task.find({ project: req.project }).populate('project')
            //{project: req.project} es un where en SQL trae todas las tareas del projecto
            //populate hace la unión de información de los modelos 'project' es la columna de datos de el modelo de Task, no es el modelo
            res.json(tasks)
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static getTaskById = async (req: Request, res: Response) => {
        try {
            const task = await Task.findById(req.task._id)
                .populate({ path: 'completedBy.user', select: '_id name email' })//path es la columna donde se va atraer la información relacionada de taskSchema, se va traer la información de quien modificó la tarea y no solamente su id
                .populate({ path: 'notes', populate: { path: 'createdBy', select: '_id name email' } })//Aquí también se va a traer la información de quien creó las notas y no sólo su id
            res.json(task)
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static updateTask = async (req: Request, res: Response) => {
        try {
            req.task.name = req.body.name
            req.task.description = req.body.description
            await req.task.save()
            res.send("Tarea actualizada correctamente")
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static deleteTask = async (req: Request, res: Response) => {
        try {
            req.project.tasks = req.project.tasks.filter(task => task._id.toString() !== req.task._id.toString())
            await Promise.allSettled([req.task.deleteOne(), req.project.save()])
            res.send("Tarea eliminada correctamente")
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static updateStatus = async (req: Request, res: Response) => {
        try {
            const { status } = req.body
            req.task.status = status
            const data = {
                user: req.user._id,
                status
            }
            req.task.completedBy.push(data)
            await req.task.save()
            res.send("Tarea actualizada")
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }
}