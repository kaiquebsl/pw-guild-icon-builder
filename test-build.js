import { addIcon } from './dist/index.js';
import { readdir } from 'fs/promises';
import { join } from 'path';
import { existsSync, copyFileSync } from 'fs';

async function testBuild() {
  console.log('🧪 Testando a construção do iconlist_guild.dds...\n');

  // Backup do arquivo original se existir
  const txtPath = './data/iconlist_guild.txt';
  const ddsPath = './data/iconlist_guild.dds';
  const testTxtPath = './data/iconlist_guild_test.txt';
  const testDdsPath = './data/iconlist_guild_test.dds';

  // Criar arquivo de teste baseado no original
  if (existsSync(txtPath)) {
    copyFileSync(txtPath, testTxtPath);
    console.log('✅ Arquivo de teste criado a partir do original\n');
  } else {
    // Criar arquivo de teste vazio
    const { writeFile } = await import('fs/promises');
    await writeFile(testTxtPath, '16\n16\n62\n62\n', 'utf-8');
    console.log('✅ Arquivo de teste vazio criado\n');
  }

  // Listar ícones disponíveis
  const iconsDir = './data/icones';
  const iconFiles = await readdir(iconsDir);
  const pngFiles = iconFiles.filter(f => f.endsWith('.png')); // Testar todos

  console.log(`📦 Encontrados ${pngFiles.length} ícones para teste\n`);

  // Processar cada ícone
  for (const iconFile of pngFiles) {
    const iconPath = join(iconsDir, iconFile);
    const match = iconFile.match(/^(\d+)_(\d+)\.png$/);
    
    if (!match) {
      console.log(`⚠️  Pulando ${iconFile} (formato inválido)`);
      continue;
    }

    const fid = parseInt(match[1], 10);
    const serverId = parseInt(match[2], 10);

    try {
      console.log(`🔄 Processando ${iconFile} (fid: ${fid}, serverId: ${serverId})...`);
      
      await addIcon({
        fid,
        serverId,
        pngPath: iconPath,
        txtPath: testTxtPath,
        ddsPath: testDdsPath
      });

      console.log(`✅ ${iconFile} adicionado com sucesso!\n`);
    } catch (error) {
      console.error(`❌ Erro ao processar ${iconFile}:`, error.message);
      console.log('');
    }
  }

  console.log('\n🎉 Teste concluído!');
  console.log(`📄 Arquivo de teste TXT: ${testTxtPath}`);
  console.log(`📄 Arquivo de teste DDS: ${testDdsPath}`);
}

testBuild().catch(console.error);

