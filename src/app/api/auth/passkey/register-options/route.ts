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

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateRegistrationOptions } from '@simplewebauthn/server';
import connectToDatabase from '@/lib/mongodb';
import Authenticator from '@/models/Authenticator';
import { cookies } from 'next/headers';
import { getWebAuthnConfig } from '@/lib/webauthn-config';

const rpName = 'AulaCheck';

export async function GET(req: Request) {
    try {
        const { rpID } = getWebAuthnConfig(req);
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        await connectToDatabase();

        // Obtener los autenticadores existentes del usuario para excluirlos
        const userAuthenticators = await Authenticator.find({ userId: session.user.id });

        const options = await generateRegistrationOptions({
            rpName,
            rpID,
            userID: Buffer.from(session.user.id),
            userName: session.user.email!,
            userDisplayName: session.user.name || session.user.email!,
            excludeCredentials: userAuthenticators.map((auth: any) => ({
                id: auth.credentialID.toString('base64url'),
                type: 'public-key' as const,
                transports: auth.transports as any,
            })),
            authenticatorSelection: {
                residentKey: 'preferred',
                userVerification: 'preferred',
                authenticatorAttachment: 'platform',
            },
        });

        // Guardar el challenge en una cookie para verificarlo luego
        const cookieStore = await cookies();
        cookieStore.set('registrationChallenge', options.challenge, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 300, // 5 minutos
            path: '/',
        });

        return NextResponse.json(options);
    } catch (error: any) {
        console.error('Error al generar opciones de registro:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
