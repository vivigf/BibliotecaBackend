const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cors());

const mongoURI = 'mongodb+srv://vivigf26:Guita8527@cluster0.my2fhsd.mongodb.net/';

mongoose.connect(mongoURI)
    .then(()=> console.log('Conectado'))
    .catch(err=> console.error('error',err));


const bookSchema = new mongoose.Schema({
    titulo: {type: String, required: true},
    editorial: {type: String, required: true},
    isbn: {type: String, required: true, unique: true },
    descripcion: {type: String, required: true}
});

const Book = mongoose.model('Book', bookSchema);

//crear libro
app.post('/libros', async (req, res)=>{
    try{
        const{titulo, editorial, isbn, descripcion}= req.body;
        if(!titulo||!editorial||!isbn||!descripcion){
            return res.status(400).json({message: 'Todos los campos son requeridos'});
        }
        const nuevoLibro = new Book({titulo, editorial, isbn,descripcion});
        await nuevoLibro.save();
        res.status(201).json(nuevoLibro);
    }catch (error){
        if (error.code === 11000) {
            return res.status(409).json({ message: 'El ISBN ya existe.', error: error.message });
        }
        res.status(500).json({message:'Error al crear el libro', error: error.message});
    }
});

//leer libros 

app.get('/libros', async(req,res)=>{
    try{
        const libros = await Book.find();
        res.json(libros);
    }catch(error){
        res.status(500).json({message: 'Error al obtener los libros', error: error.message});
    }
});

//actualizar libros
app.put('/libros/:isbn', async(req,res)=>{
    try{
        const {isbn} = req.params;
        const {titulo,editorial,descripcion} = req.body;

        const actualizarLibro = await Book.findOneAndUpdate(
            {isbn: req.params.isbn},
            {titulo,editorial,descripcion},
            {new: true}
        );

        if(!actualizarLibro){
            return res.status(404).json({message: 'Libro no encontrado'});
        }

        res.json(actualizarLibro);
    }catch(error){
        res.status(500).json({message: 'Error al actualizar el libro', error: error.message});
    }
});

//eliminar libro
app.delete('/libros/:isbn', async(req,res)=>{
    try{
        const {isbn} = req.params;
        const eliminarLibro = await Book.findOneAndDelete({isbn});

        if(!eliminarLibro){
            return res.status(404).json({message: 'Libro no encontrado'});
        }

        res.json({message:'Libro eliminado correctamente'});
    }catch(error){
        console.error("Mongoose DELETE Error:", error);
        res.status(500).json({message: 'Error al eliminar el libro', error: error.message});
    }
});

//iniciar servidor
app.listen(PORT, ()=>{
    console.log(`Servidor escuchado en http://localhost:${PORT}`);
});
