/**
 * POST /session/renew
 *
 * La llama el panel cada pocos minutos mientras se está trabajando
 * (ver SessionKeeper). Responde { active } y, si al token le queda menos
 * de la mitad de su vida, pide uno nuevo a la API y lo guarda en la cookie.
 *
 * Así la sesión no caduca mientras se usa el panel: solo tras un rato
 * sin actividad (1 hora, o 30 días con "Mantener la sesión iniciada").
 *
 * Es una ruta y no una Server Action a propósito: guardar una cookie desde
 * una acción hace que Next.js vuelva a pedir los datos de la página, y no
 * queremos que eso ocurra mientras se edita una ficha.
 */

import { NextResponse } from "next/server";
import { apiRequest } from "@/lib/api";
import { decodeToken, getToken, isExpired, needsRenewal, saveTokenResponse, type TokenResponse } from "@/lib/session";

export async function POST() {
  const token = await getToken();
  const info = token ? decodeToken(token) : null;

  if (!info || isExpired(info)) {
    return NextResponse.json({ active: false });
  }

  if (needsRenewal(info)) {
    try {
      const { data } = await apiRequest<TokenResponse>("/api/v1/auth/refresh", {
        method: "POST",
        throwOnUnauthorized: true,
      });
      await saveTokenResponse(data);
    } catch {
      // API apagada o usuario desactivado: se informa sin tocar la cookie.
      // Si el token aún vale, se intentará en la siguiente comprobación.
      return NextResponse.json({ active: !isExpired(info) });
    }
  }

  return NextResponse.json({ active: true });
}
