import { addIcon } from './dist/index.js';
import { readdir } from 'fs/promises';
import { join } from 'path';
import { existsSync, copyFileSync } from 'fs';

async function testSimple() {
  console.log('🧪 Teste simples da construção do iconlist_guild.dds...\n');

  const txtPath = './data/iconlist_guild.txt';
  const ddsPath = './data/iconlist_guild.dds';
  const testTxtPath = './data/iconlist_guild_test.txt';
  const testDdsPath = './data/iconlist_guild_test.dds';

  // Criar arquivo de teste baseado no original
  if (existsSync(txtPath)) {
    copyFileSync(txtPath, testTxtPath);
    console.log('✅ Arquivo de teste criado a partir do original\n');
  } else {
    const { writeFile } = await import('fs/promises');
    await writeFile(testTxtPath, '16\n16\n62\n62\n', 'utf-8');
    console.log('✅ Arquivo de teste vazio criado\n');
  }

  // Testar com alguns ícones específicos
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
        ddsPath: testDdsPath
      });

      console.log(`✅ ${file} adicionado com sucesso!\n`);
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
}

testSimple().catch(console.error);

