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

export type AttendanceStatus = 'present' | 'absent' | 'late';

interface AttendanceStats {
  totalClasses: number;
  presentCount: number;
  absentCount: number;
  presentPercentage: string;
  absentPercentage: string;
}

/**
 * Calculates attendance statistics for a single student,
 * excluding dates marked as suspensions.
 */
export function calculateStudentAttendanceStats(
  dates: string[],
  studentRecords: Record<string, AttendanceStatus>,
  suspensions?: Record<string, { reason: string; note?: string }>
): AttendanceStats {
  // Un alumno puede no tener registros en ciertas fechas (ej. si ingresó tarde al curso)
  const validDates = dates.filter((date) => !suspensions?.[date] && studentRecords[date] !== undefined);
  const totalClasses = validDates.length;
  
  const presentCount = validDates.filter(
    (date) => studentRecords[date] === 'present' || studentRecords[date] === 'late'
  ).length;
  
  const absentCount = validDates.filter(
    (date) => studentRecords[date] === 'absent'
  ).length;

  const presentPercentage =
    totalClasses > 0 ? ((presentCount / totalClasses) * 100).toFixed(0) : '0';
  const absentPercentage =
    totalClasses > 0 ? ((absentCount / totalClasses) * 100).toFixed(0) : '0';

  return {
    totalClasses,
    presentCount,
    absentCount,
    presentPercentage,
    absentPercentage,
  };
}
