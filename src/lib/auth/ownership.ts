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

import { ObjectId } from 'mongodb';
import { getCoursesCollection } from '../mongodb/collections';

/**
 * Verifica que el usuario sea el owner de un curso
 * @param courseId - ID del curso
 * @param userId - ID del usuario de NextAuth (MongoDB _id como string)
 * @returns true si el usuario es owner, false en caso contrario
 */
export async function verifyCourseOwnership(
  courseId: ObjectId,
  userId: string
): Promise<boolean> {
  try {
    const coursesCollection = await getCoursesCollection();
    const course = await coursesCollection.findOne({ _id: courseId });

    if (!course) {
      return false;
    }

    return course.ownerId === userId;
  } catch (error) {
    console.error('Error verifying course ownership:', error);
    return false;
  }
}

/**
 * Verifica que el usuario tenga acceso a un alumno
 * (debe ser owner de al menos un curso donde esté matriculado el alumno)
 * @param studentId - ID del alumno
 * @param userId - ID del usuario de NextAuth (MongoDB _id como string)
 * @returns true si el usuario tiene acceso, false en caso contrario
 */
export async function verifyStudentAccess(
  studentId: ObjectId,
  userId: string
): Promise<boolean> {
  try {
    const coursesCollection = await getCoursesCollection();
    const { getEnrollmentsCollection } = await import('../mongodb/collections');
    const enrollmentsCollection = await getEnrollmentsCollection();

    // Buscar enrollments del alumno
    const enrollments = await enrollmentsCollection
      .find({ studentId, status: 'active' })
      .toArray();

    if (enrollments.length === 0) {
      return false;
    }

    // Verificar si el usuario es owner de alguno de los cursos
    const courseIds = enrollments.map(e => e.courseId);
    const userCourse = await coursesCollection.findOne({
      _id: { $in: courseIds },
      ownerId: userId,
    });

    return userCourse !== null;
  } catch (error) {
    console.error('Error verifying student access:', error);
    return false;
  }
}
