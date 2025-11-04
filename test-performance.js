import { addIcon } from './dist/index.js';
import { readdir } from 'fs/promises';
import { join } from 'path';
import { existsSync, copyFileSync, readFileSync, writeFileSync } from 'fs';

async function testPerformance() {
  console.log('⚡ Teste de performance com 50 ícones...\n');

  const txtPath = './data/iconlist_guild.txt';
  const testTxtPath = './data/iconlist_guild_perf_test.txt';
  const testDdsPath = './data/iconlist_guild_perf_test.dds';
  const iconsDir = './data/icones';

  // Preparar arquivo de teste
  if (existsSync(txtPath)) {
    const content = readFileSync(txtPath, 'utf-8');
    const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    if (lines.length >= 4) {
      const line3 = parseInt(lines[2], 10);
      const line4 = parseInt(lines[3], 10);
      
      if (line3 > 100 || line4 > 100) {
        writeFileSync(testTxtPath, content, 'utf-8');
      } else {
        const iconWidth = parseInt(lines[0], 10) || 16;
        const iconHeight = parseInt(lines[1], 10) || 16;
        const gridWidth = parseInt(lines[2], 10) || 62;
        const gridHeight = parseInt(lines[3], 10) || 62;
        const icons = lines.slice(4);
        
        const ddsWidth = gridWidth * iconWidth;
        const ddsHeight = gridHeight * iconHeight;
        
        const newContent = [
          iconWidth.toString(),
          iconHeight.toString(),
          ddsWidth.toString(),
          ddsHeight.toString(),
          ...icons
        ].join('\n');
        
        writeFileSync(testTxtPath, newContent, 'utf-8');
      }
    } else {
      writeFileSync(testTxtPath, '16\n16\n992\n992\n', 'utf-8');
    }
  } else {
    writeFileSync(testTxtPath, '16\n16\n992\n992\n', 'utf-8');
  }

  // Listar ícones disponíveis
  const iconFiles = await readdir(iconsDir);
  const pngFiles = iconFiles
    .filter(f => f.endsWith('.png'))
    .filter(f => {
      const match = f.match(/^(\d+)_(\d+)\.png$/);
      return match !== null;
    })
    .slice(0, 50); // Pegar os primeiros 50

  console.log(`📦 Processando ${pngFiles.length} ícones...\n`);

  const startTime = Date.now();
  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < pngFiles.length; i++) {
    const iconFile = pngFiles[i];
    const match = iconFile.match(/^(\d+)_(\d+)\.png$/);
    
    if (!match) continue;

    const fid = parseInt(match[1], 10);
    const serverId = parseInt(match[2], 10);
    const iconPath = join(iconsDir, iconFile);

    try {
      const iconStartTime = Date.now();
      
      await addIcon({
        fid,
        serverId,
        pngPath: iconPath,
        txtPath: testTxtPath,
        ddsPath: testDdsPath,
        iconsDir: iconsDir
      });

      const iconTime = Date.now() - iconStartTime;
      successCount++;
      
      if ((i + 1) % 10 === 0 || i === 0) {
        console.log(`✅ [${i + 1}/${pngFiles.length}] ${iconFile} (${iconTime}ms)`);
      }
    } catch (error) {
      errorCount++;
      console.error(`❌ Erro ao processar ${iconFile}:`, error.message);
    }
  }

  const totalTime = Date.now() - startTime;
  const avgTime = successCount > 0 ? totalTime / successCount : 0;

  console.log('\n' + '='.repeat(50));
  console.log('📊 Resultados do teste de performance:');
  console.log('='.repeat(50));
  console.log(`✅ Sucessos: ${successCount}`);
  console.log(`❌ Erros: ${errorCount}`);
  console.log(`⏱️  Tempo total: ${(totalTime / 1000).toFixed(2)}s`);
  console.log(`⚡ Tempo médio por ícone: ${avgTime.toFixed(2)}ms`);
  console.log(`📈 Throughput: ${((successCount / totalTime) * 1000).toFixed(2)} ícones/segundo`);
  console.log('='.repeat(50));

  if (existsSync(testDdsPath)) {
    const { stat } = await import('fs/promises');
    const stats = await stat(testDdsPath);
    console.log(`📄 Arquivo DDS gerado: ${(stats.size / 1024).toFixed(2)} KB`);
  }

  // Mostrar estatísticas do TXT
  if (existsSync(testTxtPath)) {
    const content = readFileSync(testTxtPath, 'utf-8');
    const lines = content.split('\n').filter(l => l.trim().length > 0);
    console.log(`📋 Total de ícones no TXT: ${lines.length - 4}`);
  }
}

testPerformance().catch(console.error);





