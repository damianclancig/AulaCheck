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

import { NextRequest } from 'next/server';

/**
 * Obtiene la configuración de WebAuthn (rpID y origin) de forma dinámica
 * basada en la petición actual o variables de entorno.
 */
export function getWebAuthnConfig(req?: Request) {
    const envRpID = process.env.NEXT_PUBLIC_RP_ID;
    const envOrigin = process.env.NEXT_PUBLIC_ORIGIN;

    // En producción, si tenemos variables de entorno, las priorizamos estrictamente
    if (process.env.NODE_ENV === 'production' && envRpID && envOrigin) {
        return { rpID: envRpID, origin: envOrigin };
    }

    // En desarrollo o si faltan variables, detectamos dinámicamente
    let host = '';
    if (req) {
        const url = new URL(req.url);
        host = url.hostname;
    }

    // El rpID NO puede incluir el protocolo ni el puerto. Debe ser solo el dominio.
    const rpID = host || envRpID || 'localhost';
    
    let origin = envOrigin;
    if (!origin && req) {
        const url = new URL(req.url);
        // El origin SÍ incluye protocolo y puerto (ej: http://localhost:3000)
        origin = `${url.protocol}//${url.host}`;
    } else if (!origin) {
        origin = `http://${rpID}`;
    }

    return { rpID, origin };
}
