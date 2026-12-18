"use server";
/**
 * Acciones de servidor para entrar y salir.
 *
 * "use server" significa que estas funciones se ejecutan siempre en el
 * servidor de Next.js, nunca en el navegador.
 */

import { redirect } from "next/navigation";
import { ApiError, apiRequest } from "@/lib/api";
import { clearToken, saveTokenResponse, type TokenResponse } from "@/lib/session";

/** Lo que el formulario recibe de vuelta si algo sale mal. */
export type LoginState = {
  error?: string;
  email?: string;
  remember?: boolean;
};

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  // Casilla "Mantener la sesión iniciada": si está marcada llega "on".
  const remember = formData.get("remember") === "on";

  if (!email || !password) {
    return { error: "Escribe tu email y tu contraseña.", email, remember };
  }

  try {
    const { data } = await apiRequest<TokenResponse>("/api/v1/auth/login", {
      method: "POST",
      body: { email, password, remember },
      auth: false,
    });
    await saveTokenResponse(data);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message, email, remember };
    throw error;
  }

  redirect("/");
}

export async function logout() {
  await clearToken();
  redirect("/login");
}
