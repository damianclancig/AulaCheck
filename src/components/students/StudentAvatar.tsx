'use client'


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

import { cn } from '@/lib/utils'

interface StudentAvatarProps {
  firstName: string
  lastName: string
  isInactive?: boolean
  className?: string
}

export function StudentAvatar({ firstName, lastName, isInactive, className }: StudentAvatarProps) {
  // Obtener las iniciales del primer nombre y primer apellido
  const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase()
  
  return (
    <div
      className={cn(
        "shrink-0 h-8 w-8 rounded-lg flex items-center justify-center transition-colors overflow-hidden",
        isInactive 
          ? "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400" 
          : "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400",
        className
      )}
    >
      <span className="text-base font-bold leading-none select-none tracking-tighter">
        {initials}
      </span>
    </div>
  )
}
