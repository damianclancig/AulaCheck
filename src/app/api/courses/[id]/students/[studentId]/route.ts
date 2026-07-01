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

import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { verifyCourseOwnership } from '@/lib/auth/ownership';
import { getCoursesCollection, getEnrollmentsCollection } from '@/lib/mongodb/collections';

interface RouteParams {
  params: Promise<{
    id: string;
    studentId: string;
  }>;
}

// DELETE /api/courses/[id]/students/[studentId] - Dar de baja alumno del curso (Baja lógica)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, studentId } = await params;
    const courseId = new ObjectId(id);
    const studentObjectId = new ObjectId(studentId);
    const userId = session.user.id;

    const isOwner = await verifyCourseOwnership(courseId, userId);
    if (!isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Intentar leer datos adicionales del body (motivo)
    let body = {};
    try {
      body = await request.json();
    } catch (e) {
      // Body vacío es aceptable si no se envía razón (compatibilidad), 
      // pero nuestro frontend nuevo siempre enviará uno.
    }

    const { reason, note } = body as { reason?: string, note?: string };

    const enrollmentsCollection = await getEnrollmentsCollection();
    const coursesCollection = await getCoursesCollection();

    // Buscar enrollment activo
    const enrollment = await enrollmentsCollection.findOne({
      courseId,
      studentId: studentObjectId,
      status: 'active',
    });

    if (!enrollment) {
      return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 });
    }

    // Marcar como inactivo con motivo
    const updateData: any = {
      status: 'inactive',
      withdrawalDate: new Date(),
    };

    if (reason) updateData.withdrawalReason = reason;
    if (note) updateData.withdrawalNote = note;

    await enrollmentsCollection.updateOne(
      { _id: enrollment._id },
      { $set: updateData }
    );

    // Decrementar contador
    await coursesCollection.updateOne(
      { _id: courseId },
      { $inc: { 'meta.studentCount': -1 } }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing student:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
