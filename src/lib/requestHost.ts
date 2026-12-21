import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

/** Host de la petición actual: la cabecera en el servidor, `location` en el navegador. */
export const getCurrentHost = createIsomorphicFn()
  .server(() => (getRequestHeader("x-forwarded-host") ?? getRequestHeader("host") ?? "").split(",")[0]?.trim() ?? "")
  .client(() => window.location.hostname);
