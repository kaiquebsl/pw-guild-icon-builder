import { addIcon } from './dist/index.js';
import { readdir } from 'fs/promises';
import { join } from 'path';
import { existsSync, copyFileSync, readFileSync, writeFileSync } from 'fs';

async function testFixed() {
  console.log('🧪 Teste corrigido da construção do iconlist_guild.dds...\n');

  const txtPath = './data/iconlist_guild.txt';
  const ddsPath = './data/iconlist_guild.dds';
  const testTxtPath = './data/iconlist_guild_test.txt';
  const testDdsPath = './data/iconlist_guild_test.dds';

  // Criar arquivo de teste no formato correto
  if (existsSync(txtPath)) {
    const content = readFileSync(txtPath, 'utf-8');
    const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    // Se já está no formato novo (linha 3 e 4 são grandes), usar como está
    // Senão, converter do formato antigo
    if (lines.length >= 4) {
      const line3 = parseInt(lines[2], 10);
      const line4 = parseInt(lines[3], 10);
      
      if (line3 > 100 || line4 > 100) {
        // Formato novo (dimensões DDS)
        copyFileSync(txtPath, testTxtPath);
      } else {
        // Formato antigo - converter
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
      // Criar arquivo básico
      writeFileSync(testTxtPath, '16\n16\n992\n992\n', 'utf-8');
    }
    console.log('✅ Arquivo de teste criado\n');
  } else {
    const { writeFile } = await import('fs/promises');
    await writeFile(testTxtPath, '16\n16\n992\n992\n', 'utf-8');
    console.log('✅ Arquivo de teste vazio criado\n');
  }

  // Testar com alguns ícones
  const testIcons = [
    { file: '0_0.png', fid: 0, serverId: 0 },
    { file: '2_4.png', fid: 2, serverId: 4 },
    { file: '2_6.png', fid: 2, serverId: 6 },
  ];

  console.log(`📦 Testando com ${testIcons.length} ícones\n`);

  for (const { file, fid, serverId } of testIcons) {
    const iconPath = join('./data/icones', file);
    
    if (!existsSync(iconPath)) {
      console.log(`⚠️  Ícone não encontrado: ${file}`);
      continue;
    }

    try {
      console.log(`🔄 Processando ${file} (fid: ${fid}, serverId: ${serverId})...`);
      
      await addIcon({
        fid,
        serverId,
        pngPath: iconPath,
        txtPath: testTxtPath,
        ddsPath: testDdsPath,
        iconsDir: './data/icones'
      });

      console.log(`✅ ${file} processado!\n`);
    } catch (error) {
      console.error(`❌ Erro ao processar ${file}:`, error.message);
      console.log('');
    }
  }

  console.log('\n🎉 Teste concluído!');
  console.log(`📄 Arquivo de teste TXT: ${testTxtPath}`);
  console.log(`📄 Arquivo de teste DDS: ${testDdsPath}`);
  
  if (existsSync(testDdsPath)) {
    const { stat } = await import('fs/promises');
    const stats = await stat(testDdsPath);
    console.log(`📊 Tamanho do DDS: ${(stats.size / 1024).toFixed(2)} KB`);
  }
  
  // Mostrar conteúdo do TXT
  if (existsSync(testTxtPath)) {
    const content = readFileSync(testTxtPath, 'utf-8');
    const lines = content.split('\n').filter(l => l.trim().length > 0);
    console.log(`\n📋 Ícones no TXT (${lines.length - 4} ícones):`);
    lines.slice(4).slice(0, 10).forEach((line, i) => {
      console.log(`   ${i + 1}. ${line}`);
    });
    if (lines.length > 14) {
      console.log(`   ... e mais ${lines.length - 14} ícones`);
    }
  }
}

testFixed().catch(console.error);

