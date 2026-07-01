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

import mongoose, { Schema, Document } from 'mongoose';

/**
 * Interfaz del documento del Autenticador (WebAuthn) para Mongoose.
 */
export interface IAuthenticator extends Document {
    credentialID: Buffer;
    credentialPublicKey: Buffer;
    counter: number;
    credentialDeviceType: string;
    credentialBackedUp: boolean;
    transports?: string[];
    userId: mongoose.Types.ObjectId;
    createdAt: Date;
    lastUsedAt: Date;
}

const AuthenticatorSchema: Schema = new Schema(
    {
        credentialID: {
            type: Buffer,
            required: true,
            unique: true
        },
        credentialPublicKey: {
            type: Buffer,
            required: true
        },
        counter: {
            type: Number,
            required: true,
            default: 0
        },
        credentialDeviceType: {
            type: String,
            required: true
        },
        credentialBackedUp: {
            type: Boolean,
            required: true
        },
        transports: {
            type: [String],
            default: []
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        lastUsedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Índice para búsquedas rápidas por userId
AuthenticatorSchema.index({ userId: 1 });

const Authenticator = mongoose.models.Authenticator || mongoose.model<IAuthenticator>('Authenticator', AuthenticatorSchema);

export default Authenticator;
