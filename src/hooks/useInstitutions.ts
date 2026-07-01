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

import useSWR from 'swr';
import { Course } from '@/types/models';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Error al cargar instituciones');
  return res.json();
};

export function useInstitutions() {
  const { data: courses, error, isLoading } = useSWR<Course[]>('/api/courses', fetcher);

  const institutions = Array.from(
    new Set((courses || []).map((course) => course.institutionName).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  return {
    institutions,
    isLoading,
    error,
  };
}
