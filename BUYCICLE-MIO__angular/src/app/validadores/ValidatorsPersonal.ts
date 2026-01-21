import { AbstractControl, AsyncValidatorFn, ValidationErrors } from "@angular/forms";
import { StorageGlobal } from "../servicios/storage-global";

export default {

    // Validador que ya tenías
    comparePasswords: (confirmPassword: string) => {
        return (control: AbstractControl): ValidationErrors | null => {
            return control.value !== confirmPassword
                ? { 'comparePasswords': { message: 'Las contraseñas no coinciden.' } }
                : null;
        };
    },

    // NUEVO: Validador asincrónico marca+modelo únicos
    modeloUnicoValidator: (storage: StorageGlobal): AsyncValidatorFn => {
        return async (control: AbstractControl): Promise<ValidationErrors | null> => {

            const cliente = storage.GetDatosCliente()();
            if (!cliente) return null;

            const marca = control.parent?.get('marca')?.value;
            const modelo = control.value;

            if (!marca || !modelo) return null;

            const existe = cliente.misAnuncios.some(a =>
                a.marca.toLowerCase() === marca.toLowerCase() &&
                a.modelo.toLowerCase() === modelo.toLowerCase()
            );

            return existe ? { modeloDuplicado: true } : null;
        };
    }
};
