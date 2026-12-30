"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  cambiarContrasenaAdmin,
  cerrarOtrasSesionesAdmin,
  cerrarSesionAdmin,
  iniciarSesionAdmin,
} from "../application/session-service";

export interface EstadoAccionAuth {
  exito: boolean;
  mensaje: string;
}

export async function accionIniciarSesion(
  _estadoPrevio: EstadoAccionAuth,
  formData: FormData
): Promise<EstadoAccionAuth> {
  const correo = String(formData.get("correo") ?? "");
  const contrasena = String(formData.get("contrasena") ?? "");

  const resultado = await iniciarSesionAdmin({ correo, contrasena });
  if (!resultado.exito) {
    return {
      exito: false,
      mensaje: resultado.mensajeError ?? "No pudimos iniciar sesión. Intenta nuevamente.",
    };
  }

  redirect("/admin");
}

export async function accionCerrarSesion(): Promise<void> {
  await cerrarSesionAdmin();
  redirect("/admin/login");
}

export async function accionCambiarContrasena(
  _estadoPrevio: EstadoAccionAuth,
  formData: FormData
): Promise<EstadoAccionAuth> {
  const contrasenaActual = String(formData.get("contrasenaActual") ?? "");
  const contrasenaNueva = String(formData.get("contrasenaNueva") ?? "");
  const confirmarContrasena = String(formData.get("confirmarContrasena") ?? "");

  if (contrasenaNueva !== confirmarContrasena) {
    return {
      exito: false,
      mensaje: "La nueva contraseña y su confirmación no coinciden.",
    };
  }

  return cambiarContrasenaAdmin({ contrasenaActual, contrasenaNueva });
}


export async function accionCerrarOtrasSesiones(): Promise<EstadoAccionAuth> {
  const res = await cerrarOtrasSesionesAdmin();
  revalidatePath("/admin/seguridad");
  return res;
}
