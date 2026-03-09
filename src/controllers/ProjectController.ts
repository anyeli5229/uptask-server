import type { Request, Response } from "express"
import Project from "../models/Project"

export class ProjectController {

    static createProject = async (req: Request, res: Response) => {
        const project = new Project(req.body)
        //Asignar manager
        project.manager = req.user._id
        try {
            await project.save()
            res.send("Proyecto creado correctamente")
        } catch (error) {
            console.log(error)
        }
    }

    static getAllProyects = async (req: Request, res: Response) => {
        try {
            const projects = await Project.find({
                $or: [ 
                    { manager: req.user._id },
                    { team: { $in: [req.user._id]  } }
                ]
            });
            res.json(projects);
        } catch (error) {
            console.log(error);
        }
    };

    static getProjectById = async (req: Request, res: Response) => {
        try {
            const project = await Project.findById(req.project._id).populate('tasks')

            if (project.manager.toString() !== req.user._id.toString() && !project.team.includes(req.user._id)) { //Si el usuario que quiere acceder no fue quien lo creo o no pertenece a los colaboradores
                const error = new Error("Acción no válida")
                return res.status(404).json({ error: error.message })
            }
            res.json(project)
        } catch (error) {
            console.log(error)
        }
    }

    static updateProject = async (req: Request, res: Response) => {
        try {
            req.project.projectName = req.body.projectName
            req.project.clientName = req.body.clientName
            req.project.description = req.body.description
            await req.project.save()
            res.send("Proyecto actualizado correctamente")
        } catch (error) {
            console.log(error)
        }
    }

    static deleteProject = async (req: Request, res: Response) => {
        try {
            await req.project.deleteOne()
            res.send("Proyecto eliminado")
        } catch (error) {
            console.log(error)
        }
    }
}