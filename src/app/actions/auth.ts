"use server";
/**
 * Acciones de servidor para entrar y salir.
 *
 * "use server" significa que estas funciones se ejecutan siempre en el
 * servidor de Next.js, nunca en el navegador.
 */

import { redirect } from "next/navigation";
import { ApiError, apiRequest } from "@/lib/api";
import { clearToken, saveToken } from "@/lib/session";

/** Lo que el formulario recibe de vuelta si algo sale mal. */
export type LoginState = {
  error?: string;
  email?: string;
};

type LoginResponse = {
  token: string;
  expires_in: number;
};

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Escribe tu email y tu contraseña.", email };
  }

  try {
    const { data } = await apiRequest<LoginResponse>("/api/v1/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    });
    await saveToken(data.token, Number(data.expires_in) || 3600);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message, email };
    throw error;
  }

  redirect("/");
}

export async function logout() {
  await clearToken();
  redirect("/login");
}
