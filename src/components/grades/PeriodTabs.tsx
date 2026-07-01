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

import { useTranslations } from 'next-intl';
import type { PeriodType } from '@/hooks/useGradeSheet';

interface PeriodTabsProps {
  selected: PeriodType;
  onChange: (period: PeriodType) => void;
}

export function PeriodTabs({ selected, onChange }: PeriodTabsProps) {
  const t = useTranslations('grades.sheet');

  const tabs: { id: PeriodType; label: string }[] = [
    { id: 1, label: t('firstSemester') },
    { id: 2, label: t('secondSemester') },
    { id: 'annual', label: t('annualClose') },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      {/* Tabs de periodo */}
      <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap flex-1 sm:flex-none ${
              selected === tab.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
