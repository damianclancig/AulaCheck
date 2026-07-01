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
import { getAttendanceCollection, getCoursesCollection } from '@/lib/mongodb/collections';
import { calculateCourseAttendance } from '@/lib/calculations';
import { Attendance } from '@/types/models';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// GET /api/courses/[id]/attendance - Historial de asistencia
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const courseId = new ObjectId(id);
    const userId = session.user.id;

    const isOwner = await verifyCourseOwnership(courseId, userId);
    if (!isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Obtener parámetros de query
    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const attendanceCollection = await getAttendanceCollection();

    // Construir query
    const query: any = { courseId };
    if (from || to) {
      query.date = {};
      if (from) query.date.$gte = from;
      if (to) query.date.$lte = to;
    }

    const attendance = await attendanceCollection
      .find(query)
      .sort({ date: -1, studentId: 1 })
      .toArray();

    return NextResponse.json(attendance);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/courses/[id]/attendance - Marcar asistencia
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const courseId = new ObjectId(id);
    const userId = session.user.id;

    const isOwner = await verifyCourseOwnership(courseId, userId);
    if (!isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { date, records, suspensionReason, suspensionNote } = body;

    // Validación
    if (!date || !Array.isArray(records)) {
      return NextResponse.json(
        { error: 'date and records array are required' },
        { status: 400 }
      );
    }

    // Si no hay suspensión, debe haber registros
    if (!suspensionReason && records.length === 0) {
      return NextResponse.json(
        { error: 'records array cannot be empty for normal classes' },
        { status: 400 }
      );
    }

    // Validar que si suspensionReason es 'other', se proporcione suspensionNote
    if (suspensionReason === 'other' && !suspensionNote) {
      return NextResponse.json(
        { error: 'suspensionNote is required when suspensionReason is "other"' },
        { status: 400 }
      );
    }

    const attendanceCollection = await getAttendanceCollection();

    // Si estamos sobrescribiendo, eliminar registros marcadores de suspensión previos
    // (registros sin studentId que solo marcan la fecha)
    await attendanceCollection.deleteMany({
      courseId,
      date,
      studentId: { $exists: false }
    });

    // Si la nueva clase es una suspensión, eliminar todos los registros de estudiantes previos
    if (suspensionReason && suspensionReason !== 'none') {
      await attendanceCollection.deleteMany({
        courseId,
        date,
        studentId: { $exists: true }
      });
    }

    // Procesar cada registro (upsert)
    const operations = records.map((record: { studentId: string; status: 'present' | 'absent' | 'late' }) => {
      const updateData: any = {
        status: record.status,
        createdAt: new Date(),
      };

      // Agregar campos de suspensión si están presentes
      if (suspensionReason) {
        updateData.suspensionReason = suspensionReason;
      }
      if (suspensionNote) {
        updateData.suspensionNote = suspensionNote;
      }

      return {
        updateOne: {
          filter: {
            courseId,
            studentId: new ObjectId(record.studentId),
            date,
          },
          update: {
            $set: updateData,
          },
          upsert: true,
        },
      };
    });

    // Solo ejecutar bulkWrite si hay operaciones (no vacío)
    if (operations.length > 0) {
      await attendanceCollection.bulkWrite(operations);
    } else if (suspensionReason && suspensionReason !== 'none') {
      // Si hay suspensión pero no hay registros, crear un registro marcador
      // Este registro no tiene studentId, solo sirve para marcar la fecha como ocupada
      await attendanceCollection.insertOne({
        courseId,
        date,
        suspensionReason,
        suspensionNote: suspensionNote || undefined,
        createdAt: new Date(),
        // No incluimos studentId ni status porque es un marcador de suspensión
      } as any);
    }

    // Recalcular promedio de asistencia del curso
    const avgAttendance = await calculateCourseAttendance(courseId);
    const coursesCollection = await getCoursesCollection();
    await coursesCollection.updateOne(
      { _id: courseId },
      { $set: { 'meta.avgAttendance': avgAttendance } }
    );

    return NextResponse.json({ success: true, avgAttendance });
  } catch (error) {
    console.error('Error marking attendance:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/courses/[id]/attendance - Eliminar registro de un día completo
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const courseId = new ObjectId(id);
    const userId = session.user.id;

    const isOwner = await verifyCourseOwnership(courseId, userId);
    if (!isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    if (!date) {
      return NextResponse.json({ error: 'date is required' }, { status: 400 });
    }

    const attendanceCollection = await getAttendanceCollection();
    
    // Eliminar todos los registros de la fecha
    await attendanceCollection.deleteMany({
      courseId,
      date
    });

    // Recalcular promedio de asistencia del curso
    const avgAttendance = await calculateCourseAttendance(courseId);
    const coursesCollection = await getCoursesCollection();
    await coursesCollection.updateOne(
      { _id: courseId },
      { $set: { 'meta.avgAttendance': avgAttendance } }
    );

    return NextResponse.json({ success: true, avgAttendance });
  } catch (error) {
    console.error('Error deleting attendance:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
