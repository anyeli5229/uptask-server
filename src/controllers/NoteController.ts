import { Request, Response } from "express"
import Note, { INote } from "../models/Note"

export class NoteController {
    static createNote = async (req: Request<{}, {}, INote>, res: Response) => {//<{}, {}, INote> Forma de tipar los req.body, por lo que el tipo de valor que va a tener content es por el interface de note (INote)
        const { content } = req.body
        const note = new Note()
        note.content = content
        note.createdBy = req.user._id
        note.task = req.task._id

        req.task.notes.push(note._id)

        try {
            await Promise.allSettled([req.task.save(), note.save()])
            res.send('Nota creada correctamente')
        } catch (error) {
            res.status(500).json({ error: 'Hubo un erro' })
        }

    }

    static getTaskNotes = async (req: Request, res: Response) => {
        try {
            const notes = await Note.find({ task: req.task._id })
            res.json(notes)
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static deleteNote = async (req: Request, res: Response) => {
        const { noteId } = req.params
        const note = await Note.findById(noteId)
        if (!note) {
            const error = new Error('Nota no encontrada')
            return res.status(500).json({ error: error.message })
        }
        if (note.createdBy.toString() !== req.user._id.toString()) {
            const error = new Error('Acción no válida')
            return res.status(409).json({ error: error.message })
        }

        req.task.notes = req.task.notes.filter(note => note.toString() !== noteId.toString())

        try {
            await Promise.allSettled([req.task.save(), note.deleteOne()])
            res.send('Nota eliminada correctamente')
        } catch (error) {
            res.status(500).json({error: 'Hubo un error'})
        }
    }
}