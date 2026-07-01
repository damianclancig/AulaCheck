'use client';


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
import { useSession } from 'next-auth/react';
import useSWR from 'swr';
import { Course } from '@/types/models';
import { CourseCard } from '@/components/courses/CourseCard';
import { CreateCourseModal } from '@/components/courses/CreateCourseModal';
import { Plus, Loader2, BookOpen } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';

const fetcher = async (url: string) => {
  const res = await fetch(url);

  if (!res.ok) throw new Error('fetch_error');
  return res.json();
};

import { PasskeyBanner } from '@/components/auth/PasskeyBanner';

export default function DashboardPage() {
  const { data: session } = useSession();
  const t = useTranslations('courses.dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: courses, error, isLoading, mutate } = useSWR<Course[]>('/api/courses', fetcher);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{t('errors.fetch')}</p>
      </div>
    );
  }

  return (
    <div>
      <PasskeyBanner />
      <div className="flex flex-col md:flex-row md:justify-between items-center mb-8 gap-4">
        <div className="text-center md:text-left">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t('title')}</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{t('description')}</p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          {t('newCourse')}
        </Button>
      </div>

      {courses && courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...courses]
            .sort((a, b) => {
              // Primero ordenar por institución
              const instCompare = a.institutionName.localeCompare(b.institutionName);
              if (instCompare !== 0) return instCompare;

              // Si es la misma institución, ordenar por turno
              const shiftOrder = { 'Mañana': 1, 'Tarde': 2, 'Noche': 3, '': 4 };
              const orderA = shiftOrder[a.shift as keyof typeof shiftOrder] || 4;
              const orderB = shiftOrder[b.shift as keyof typeof shiftOrder] || 4;
              
              return orderA - orderB;
            })
            .map((course) => (
            <CourseCard key={course._id.toString()} course={course} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-[var(--bg-card)] rounded-xl border border-gray-200 dark:border-gray-800 border-dashed transition-colors duration-200">
          <div className="bg-indigo-50 dark:bg-indigo-900/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">{t('empty.title')}</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
            {t('empty.description')}
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-indigo-600 dark:text-indigo-400 font-medium hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline"
          >
            {t('empty.button')}
          </button>
        </div>
      )}

      <CreateCourseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCourseCreated={() => mutate()}
      />
    </div>
  );
}
