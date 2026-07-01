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

import { Collection } from 'mongodb';
import { getDatabase } from './client';
import type {
  User,
  School,
  Course,
  Student,
  Enrollment,
  Attendance,
  Grade,
  JoinRequest,
  GradeSheetMeta,
  BehavioralPoints,
} from '@/types/models';

// Helper functions para acceder a colecciones tipadas
export async function getUsersCollection(): Promise<Collection<User>> {
  const db = await getDatabase();
  return db.collection<User>('users');
}

export async function getSchoolsCollection(): Promise<Collection<School>> {
  const db = await getDatabase();
  return db.collection<School>('schools');
}

export async function getCoursesCollection(): Promise<Collection<Course>> {
  const db = await getDatabase();
  return db.collection<Course>('courses');
}

export async function getStudentsCollection(): Promise<Collection<Student>> {
  const db = await getDatabase();
  return db.collection<Student>('students');
}

export async function getEnrollmentsCollection(): Promise<Collection<Enrollment>> {
  const db = await getDatabase();
  return db.collection<Enrollment>('enrollments');
}

export async function getAttendanceCollection(): Promise<Collection<Attendance>> {
  const db = await getDatabase();
  return db.collection<Attendance>('attendance');
}

export async function getGradesCollection(): Promise<Collection<Grade>> {
  const db = await getDatabase();
  return db.collection<Grade>('grades');
}

export async function getJoinRequestsCollection(): Promise<Collection<JoinRequest>> {
  const db = await getDatabase();
  return db.collection<JoinRequest>('joinRequests');
}

export async function getGradeSheetMetaCollection(): Promise<Collection<GradeSheetMeta>> {
  const db = await getDatabase();
  return db.collection<GradeSheetMeta>('gradeSheetMeta');
}

export async function getBehavioralPointsCollection(): Promise<Collection<BehavioralPoints>> {
  const db = await getDatabase();
  return db.collection<BehavioralPoints>('behavioralPoints');
}
