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

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function useStudentActions(onStudentUpdated?: () => void) {
  const router = useRouter();
  const [loadingFlags, setLoadingFlags] = useState<Record<string, Record<string, boolean>>>({});
  const [optimisticFlags, setOptimisticFlags] = useState<Record<string, Record<string, boolean>>>({});

  const handleToggleFlag = async (studentId: string, flag: 'requiresAttention' | 'isRepeating', currentValue: boolean) => {
    const newValue = !currentValue;

    // Set optimistic update
    setOptimisticFlags((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [flag]: newValue,
      },
    }));

    // Set loading state
    setLoadingFlags((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [flag]: true,
      },
    }));

    try {
      const response = await fetch(`/api/students/${studentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          [flag]: newValue,
        }),
      });

      if (!response.ok) throw new Error('Error al actualizar el alumno');

      if (onStudentUpdated) {
        onStudentUpdated();
      }

      router.refresh();
    } catch (error) {
      console.error('Error updating flag:', error);
      // Revert optimistic change on error
      setOptimisticFlags((prev) => ({
        ...prev,
        [studentId]: {
          ...(prev[studentId] || {}),
          [flag]: currentValue,
        },
      }));
    } finally {
      // Clear loading state
      setLoadingFlags((prev) => ({
        ...prev,
        [studentId]: {
          ...(prev[studentId] || {}),
          [flag]: false,
        },
      }));
    }
  };

  const handleAddComment = async (studentId: string, currentNotes: string, comment: string) => {
    const newNotes = currentNotes ? `${currentNotes}\n\n${comment}` : comment;

    setLoadingFlags((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        comment: true,
      },
    }));

    try {
      const response = await fetch(`/api/students/${studentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notes: newNotes,
        }),
      });

      if (!response.ok) throw new Error('Error al actualizar el alumno');

      if (onStudentUpdated) {
        onStudentUpdated();
      }

      router.refresh();
      return true;
    } catch (error) {
      console.error('Error adding comment:', error);
      return false;
    } finally {
      setLoadingFlags((prev) => ({
        ...prev,
        [studentId]: {
          ...(prev[studentId] || {}),
          comment: false,
        },
      }));
    }
  };

  return {
    handleToggleFlag,
    handleAddComment,
    loadingFlags,
    optimisticFlags,
  };
}
