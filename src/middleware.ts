/*
 * Copyright 2026 Clancig FullstackWeb
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Solo se aplicará el middleware a las rutas que no sean:
  // - Rutas de la API (/api/*)
  // - Archivos estáticos bajo /_next/ (archivos de compilación)
  // - Archivos ubicados en la carpeta public (imágenes, favicon, etc.)
  matcher: ['/((?!api|_next|.*\\..*).*)']
};

export function middleware(request: any) {
    const response = createMiddleware(routing)(request);
    
    // Añadir CSP para WebAuthn
    // Nota: 'connect-src' debe permitir el origen actual para las llamadas a la API
    // En producción esto debería ser más granular.
    response.headers.set(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://*.clancig.com.ar;"
    );
    
    return response;
}
