import express, { Request, Response,NextFunction } from 'express';
import Cliente from '../../modelos/modelos_mongoose_ORM/Cliente';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import JwtService from '../../servicios/JwtService';

const routerCliente = express.Router();

routerCliente.post('/Login',  async (req:Request, res:Response, next:NextFunction) => {
    // Lógica para manejar el login del cliente
    try {
        const { email, password } = req.body;
        console.log(`Datos recibidos en login del cliente: email: ${email}, password: ${password}`);

        await mongoose.connect(process.env.URL_MONGODB!);
        const cliente = await Cliente.findOne({ 'cuenta.email': email }).exec();
        const passwordMatch = cliente ? await bcrypt.compare(password, cliente.cuenta.password) : false;
        if (! cliente || ! passwordMatch || ! cliente.cuenta.cuentaActivada ) throw new Error('Cliente no encontrado con ese email o password o la cuenta no esta activada');

        cliente.cuenta.password = ''; //eliminamos el password de la respuesta
        //generar tokens JWT de acceso y refresh
        const tokens = JwtService.generarJWT({ email: cliente.cuenta.email, idCliente: cliente._id }, '1h', true);
        console.log('datos a mandar...', { cliente, accessToken: tokens[0], refreshToken: tokens[1] });
        
        res.send({ codigo: 0, mensaje: 'Login ok...', datos: { cliente, accessToken: tokens[0], refreshToken: tokens[1] } });
    
    } catch (error) {
        console.error('Error en login del cliente:', error);
    }
    
});


routerCliente.post('/Registro', async (req:Request, res:Response, next:NextFunction) => {
    try {
        console.log('Datos recibidos en el servidor para registro de cliente:', req.body);
        const { nombre, apellidos, email, password, planAmigo, genero } = req.body;
        const nuevoCliente = new Cliente({
            nombre,
            apellidos,
            genero,
            cuenta: {
                email,
                password: bcrypt.hashSync(password, 10), // Hashear la contraseña antes de guardarla
                cuentaActiva: false,
                fechaCreacionCuenta: Date.now(),
                telefonoContacto: '',
                imagenAvatar: '',
            },
            nifcif: '',
            fechaNacmiento: null,
            direcciones: [],
            misAnuncios: [],
            pedidosYVentas: []
        });
        await mongoose.connect(process.env.URL_MONGODB || 'mongodb://127.0.0.1:27017/HSN');

        const resInsert=await nuevoCliente.save();
        console.log('Nuevo cliente registrado en la base de datos:', resInsert);
        res.status(200).send({ codigo: 0, mensaje: 'Cliente registrado con exito.', datos: resInsert });

    } catch (error) {
        console.error('Error al registrar nuevo cliente:', error);
        res.status(200).send({ codigo: 1, mensaje: 'Error al registrar cliente.', datos: error });
    } finally {
        await mongoose.disconnect();
    }


});


routerCliente.post('/CrearAnuncio', async (req: Request, res: Response) => {
    try {
        console.log("Datos recibidos para crear anuncio:", req.body);

        const { idCliente, anuncio } = req.body;

        if (!idCliente || !anuncio) {
            return res.status(400).send({
                codigo: 1,
                mensaje: "Faltan datos: idCliente o anuncio"
            });
        }

        await mongoose.connect(process.env.URL_MONGODB!);

        const imagenesBase64 = anuncio.imagenes.map((img: any) => {
            return Buffer.from(img, 'binary').toString('base64');
        });

        const anuncioFinal = {
            ...anuncio,
            imagenes: imagenesBase64,
            estadoAnuncio: "En revisión", 
            fechaCreacion: Date.now()
        };

        const clienteActualizado = await Cliente.findByIdAndUpdate(
            idCliente,
            { $push: { misAnuncios: anuncioFinal } },
            { new: true }
        );

        if (!clienteActualizado) {
            return res.status(404).send({
                codigo: 1,
                mensaje: "Cliente no encontrado"
            });
        }

        res.send({
            codigo: 0,
            mensaje: "Anuncio creado correctamente",
            datos: clienteActualizado
        });

    } catch (error) {
        console.error("Error al crear anuncio:", error);
        res.status(500).send({
            codigo: 1,
            mensaje: "Error interno al crear anuncio",
            datos: error
        });
    } finally {
        await mongoose.disconnect();
    }
});

export default routerCliente;