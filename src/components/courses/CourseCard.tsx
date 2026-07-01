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

import { Course } from '@/types/models';
import { Calendar, Users, BarChart3, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useTranslations, useLocale } from 'next-intl';
import { Card } from '@/components/ui/Card';

interface CourseCardProps {
  course: Course;
}
export function CourseCard({ course }: CourseCardProps) {
  const t = useTranslations('courses');
  const localeStr = useLocale();

  // Parsear fecha directamente del string YYYY-MM-DD sin conversión UTC
  const formatStartDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString(localeStr, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const startDate = formatStartDate(course.startDate);

  const attendancePercent = (course.meta.avgAttendance * 100).toFixed(0);

  return (
    <Link href={`/dashboard/courses/${course._id}`} className="block h-full">
      <Card variant="interactive" className="group h-full flex flex-col">
        {/* Cabecera de la institución separada y centrada */}
        <div className="bg-indigo-50/50 dark:bg-accent-500/10 py-1.5 px-3 border-b border-indigo-100 dark:border-accent-500/20 text-center">
          <p className="text-[10px] font-bold text-indigo-500 dark:text-accent-300 uppercase tracking-widest mb-0 opacity-80 leading-tight">
            {t('card.institution')}
          </p>
          <h2 className="text-xl md:text-2xl font-black text-gray-900 dark:text-accent-50 leading-tight">
            {course.institutionName}
          </h2>
        </div>

        <div className="p-5 flex-1">
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">{t('card.course')}</span>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-tight">
                  {course.name}
                </h3>
                {course.shift && (
                  <p className={`text-sm font-bold mt-1.5 ${course.shift === 'Mañana' ? 'text-amber-600 dark:text-amber-400'
                    : course.shift === 'Tarde' ? 'text-orange-600 dark:text-orange-400'
                      : 'text-indigo-600 dark:text-indigo-400'
                    }`}>
                    {t('card.shift')}: {
                      course.shift === 'Mañana' ? t('shifts.morning') :
                      course.shift === 'Tarde' ? t('shifts.afternoon') :
                      course.shift === 'Noche' ? t('shifts.night') : course.shift
                    }
                  </p>
                )}
              </div>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold px-3 py-1 rounded-lg shrink-0 ml-3 border border-indigo-100 dark:border-indigo-800">
              {t('card.students', { count: course.meta.studentCount })}
            </div>
          </div>

          {course.description && (
            <p className="text-base text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 leading-relaxed">
              {course.description}
            </p>
          )}

          <div className="grid grid-cols-1 gap-2.5">
            <div className="flex items-center text-sm font-medium text-gray-600 dark:text-gray-300">
              <Calendar className="w-5 h-5 mr-3 text-indigo-500/70" />
              <span>{t('card.startDate')}: <span className="text-gray-900 dark:text-gray-100">{startDate}</span></span>
            </div>

            <div className="flex items-center text-sm font-medium text-gray-600 dark:text-gray-300">
              <BarChart3 className="w-5 h-5 mr-3 text-indigo-500/70" />
              <span>{t('card.attendance')}: <span className="text-gray-900 dark:text-gray-100">{attendancePercent}% {t('card.avg')}</span></span>
            </div>
          </div>
        </div>

        <div className="bg-gray-50/50 dark:bg-gray-800/30 px-5 py-3 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center group-hover:bg-primary-50/80 dark:group-hover:bg-accent-500/20 transition-all">
          <span className="text-sm font-bold text-primary-600/80 dark:text-accent-300/80 group-hover:text-primary-600 dark:group-hover:text-accent-200">{t('card.viewManagement')}</span>
          <ArrowRight className="w-5 h-5 text-primary-400 dark:text-accent-400 transform group-hover:translate-x-1.5 transition-transform" />
        </div>
      </Card>
    </Link>
  );
}
