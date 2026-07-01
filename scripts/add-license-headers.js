const fs = require('fs');
const path = require('path');

const COPYRIGHT_HEADER = `/*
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
 */`;

function getFilesRecursively(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      getFilesRecursively(filePath, fileList);
    } else {
      const ext = path.extname(file);
      if (['.js', '.jsx', '.ts', '.tsx'].includes(ext)) {
        fileList.push(filePath);
      }
    }
  }
  return fileList;
}

function processFiles() {
  const srcDir = path.join(__dirname, '../src');
  if (!fs.existsSync(srcDir)) {
    console.error('El directorio src no existe.');
    process.exit(1);
  }

  const files = getFilesRecursively(srcDir);
  let modifiedCount = 0;
  let skippedCount = 0;

  for (const file of files) {
    let content = fs.readFileSync(file, 'utf8');

    // Verificar si ya tiene la licencia o copyright para evitar duplicados
    if (content.includes('Copyright 2026 Clancig FullstackWeb') || content.includes('Apache License, Version 2.0')) {
      skippedCount++;
      continue;
    }

    // Detectar si empieza con 'use client' o 'use server' (con comillas simples o dobles y opcionalmente punto y coma)
    const useDirectiveRegex = /^(\s*['"]use client['"];?\s*|\s*['"]use server['"];?\s*)/;
    const match = content.match(useDirectiveRegex);

    let newContent;
    if (match) {
      const directive = match[0];
      const restOfContent = content.substring(directive.length);
      // Insertar el copyright después de la directiva, con los espaciados limpios
      newContent = directive + '\n' + COPYRIGHT_HEADER + '\n\n' + restOfContent.trimStart();
    } else {
      // Insertar al inicio del archivo
      newContent = COPYRIGHT_HEADER + '\n\n' + content.trimStart();
    }

    fs.writeFileSync(file, newContent, 'utf8');
    console.log(`Cabecera añadida a: ${path.relative(path.join(__dirname, '..'), file)}`);
    modifiedCount++;
  }

  console.log(`\nProceso completado.`);
  console.log(`Archivos modificados: ${modifiedCount}`);
  console.log(`Archivos omitidos (ya tenían licencia): ${skippedCount}`);
}

processFiles();
