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
import { getAttendanceCollection } from '@/lib/mongodb/collections';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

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

    const attendanceCollection = await getAttendanceCollection();

    // Get all attendance records for this course
    const attendanceRecords = await attendanceCollection
      .find({ courseId })
      .sort({ date: 1 })
      .toArray();

    // Extract unique dates (sorted ascending)
    const datesSet = new Set<string>();
    attendanceRecords.forEach(record => {
      if (record.date) {
        datesSet.add(record.date);
      }
    });
    const dates = Array.from(datesSet);

    // Build records map: { studentId: { date: status } }
    const records: Record<string, Record<string, string>> = {};
    const suspensions: Record<string, { reason: string; note?: string }> = {};

    attendanceRecords.forEach(record => {
      // Si no tiene studentId, es un marcador de suspensión
      if (!record.studentId) {
        if (record.date && record.suspensionReason) {
          suspensions[record.date] = {
            reason: record.suspensionReason,
            note: record.suspensionNote
          };
        }
        return;
      }

      if (!record.status) {
        return;
      }

      const studentId = record.studentId.toString();
      const date = record.date;
      const status = record.status as string;

      if (!records[studentId]) {
        records[studentId] = {};
      }

      records[studentId][date] = status;
    });

    return NextResponse.json({
      dates,
      records,
      suspensions
    });

  } catch (error) {
    console.error('Error fetching attendance records:', error);
    return NextResponse.json(
      { error: 'Error al obtener registros de asistencia' },
      { status: 500 }
    );
  }
}
