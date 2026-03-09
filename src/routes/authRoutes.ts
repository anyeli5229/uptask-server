import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { body, param } from "express-validator";
import { handleInputErrors } from "../middleware/validation";
import { authenticate } from "../middleware/auth";

const router = Router()

router.post("/create-account",
    body("name")
        .notEmpty().withMessage("Debes de añadir un nombre de usuario"),
    body("password")
        .isLength({ min: 8 }).withMessage("Debes de ingrear una contraseña con minímo 8 caracteres"),
    body("password_confirmation").custom((value, { req }) => {//value es el valor que se ingresa en password_confirmation y req son todos los demás requests como email, name y password
        if (value !== req.body.password) {
            throw new Error("Las contraseñas no son iguales")
        }
        return true
    }),
    body("email")
        .isEmail().withMessage("El email que ingresaste no es válido "),
    handleInputErrors,
    AuthController.createAccount
)

router.post("/confirm-account",
    body("token")
        .notEmpty().withMessage("Debes de añadir un un token válido"),
    handleInputErrors,
    AuthController.confirmAccount
)

router.post("/login",
    body("email")
        .isEmail().withMessage("El email que ingresaste no es válido "),
    body("password")
        .notEmpty().withMessage("Debes de ingrear tu contraseña"),
    handleInputErrors,
    AuthController.login
)

router.post("/request-code",
    body("email")
        .isEmail().withMessage("El email que ingresaste no es válido "),
    handleInputErrors,
    AuthController.requestConfirmationCode
)

router.post("/forgot-password",
    body("email")
        .isEmail().withMessage("El email que ingresaste no es válido "),
    handleInputErrors,
    AuthController.forgotPassword
)

router.post('/validate-token',
    body('token')
        .notEmpty().withMessage('El token no puede ir vacio'),
    handleInputErrors,
    AuthController.validateToken
)

router.post('/update-password/:token',
    param('token')
        .isNumeric().withMessage('Token no válido'),
    body('password')
        .isLength({ min: 8 }).withMessage('La contraseña es muy corta, minimo 8 caracteres'),
    body('password_confirmation').custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error('Las contraseñas no son iguales')
        }
        return true
    }),
    handleInputErrors,
    AuthController.updatePasswordWithToken
)

router.get('/user', authenticate, AuthController.user)

/** Profile */
router.put('/profile',
    authenticate,
    body('name')
        .notEmpty().withMessage('El nombre no puede ir vacio'),
    body('email')
        .isEmail().withMessage('Email no válido'),
    handleInputErrors,
    AuthController.updateProfile
)

router.post('/update-password',
    authenticate,
    body('current_password')
        .notEmpty().withMessage('La contraseña actual no puede ir vacio'),
    body('password')
        .isLength({ min: 8 }).withMessage('La contraseña es muy corto, minimo 8 caracteres'),
    body('password_confirmation').custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error('Las contraseñas no son iguales')
        }
        return true
    }),
    handleInputErrors,
    AuthController.updateCurrentUserPassword
)

router.post('/check-password',
    authenticate,
    body('password')
        .notEmpty().withMessage('La contraseña no puede ir vacía'),
    handleInputErrors,
    AuthController.checkPassword
)
export default router