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

import { memo } from 'react';
import { Check, XCircle, Clock } from 'lucide-react';

type AttendanceStatus = 'present' | 'absent' | 'late';

interface AttendanceIconProps {
  status?: AttendanceStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const AttendanceIcon = memo(function AttendanceIcon({ status, size = 'md' }: AttendanceIconProps) {
  if (!status) {
    return <span className="text-gray-300 text-sm">-</span>;
  }
  
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-5 h-5' : 'w-6 h-6';
  
  switch (status) {
    case 'present':
      return <Check className={`${iconSize} text-green-600`} />;
    case 'absent':
      return <XCircle className={`${iconSize} text-red-600`} />;
    case 'late':
      return <Clock className={`${iconSize} text-yellow-600`} />;
    default:
      return <span className="text-gray-300 text-sm">-</span>;
  }
});
