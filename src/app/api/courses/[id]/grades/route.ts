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
import { getGradesCollection } from '@/lib/mongodb/collections';
import { calculateStudentAverage } from '@/lib/calculations';
import { Grade } from '@/types/models';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// GET /api/courses/[id]/grades - Obtener calificaciones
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
    const studentId = searchParams.get('studentId');

    const gradesCollection = await getGradesCollection();

    const query: any = { courseId };
    if (studentId) {
      query.studentId = new ObjectId(studentId);
    }

    const grades = await gradesCollection
      .find(query)
      .sort({ date: -1 })
      .toArray();

    // Si se filtró por alumno, calcular promedio
    let average = null;
    if (studentId) {
      average = await calculateStudentAverage(courseId, new ObjectId(studentId));
    }

    return NextResponse.json({
      grades,
      average,
    });
  } catch (error) {
    console.error('Error fetching grades:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/courses/[id]/grades - Crear calificación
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
    const { studentId, assessment, date, score, weight } = body;

    // Validación
    if (!studentId || !assessment || !date || score === undefined || weight === undefined) {
      return NextResponse.json(
        { error: 'studentId, assessment, date, score, and weight are required' },
        { status: 400 }
      );
    }

    if (score < 0 || score > 10) {
      return NextResponse.json(
        { error: 'score must be between 0 and 10' },
        { status: 400 }
      );
    }

    const gradesCollection = await getGradesCollection();

    const newGrade: Omit<Grade, '_id'> = {
      courseId,
      studentId: new ObjectId(studentId),
      assessment,
      date: date, // Guardar como string YYYY-MM-DD
      score: parseFloat(score),
      weight: parseFloat(weight),
      createdAt: new Date(),
    };

    const result = await gradesCollection.insertOne(newGrade as Grade);
    const createdGrade = await gradesCollection.findOne({ _id: result.insertedId });

    // Calcular nuevo promedio del alumno
    const average = await calculateStudentAverage(courseId, new ObjectId(studentId));

    return NextResponse.json({
      grade: createdGrade,
      average,
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating grade:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
