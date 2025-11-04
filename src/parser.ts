import { readFile, writeFile } from 'fs/promises';
import { IconListConfig, IconPosition } from './types.js';

export async function parseIconList(txtPath: string): Promise<IconListConfig> {
  const content = await readFile(txtPath, 'utf-8');
  const lines = content.split('\n').map((line: string) => line.trim()).filter((line: string) => line.length > 0);
  
  if (lines.length < 4) {
    throw new Error('Icon list file must have at least 4 lines (iconWidth, iconHeight, ddsWidth, ddsHeight)');
  }

  // Format: linha 1 = largura ícone, linha 2 = altura ícone, linha 3 = largura DDS, linha 4 = altura DDS
  const iconWidth = parseInt(lines[0], 10);
  const iconHeight = parseInt(lines[1], 10);
  const ddsWidth = parseInt(lines[2], 10);
  const ddsHeight = parseInt(lines[3], 10);

  if (isNaN(iconWidth) || isNaN(iconHeight) || isNaN(ddsWidth) || isNaN(ddsHeight)) {
    throw new Error('Invalid numeric values in icon list header');
  }

  // Calculate grid dimensions from DDS dimensions
  const gridWidth = Math.floor(ddsWidth / iconWidth);
  const gridHeight = Math.floor(ddsHeight / iconHeight);

  const icons = lines.slice(4);

  return {
    iconWidth,
    iconHeight,
    gridWidth,
    gridHeight,
    icons
  };
}

export function calculateIconPosition(index: number, gridWidth: number): IconPosition {
  const row = Math.floor(index / gridWidth);
  const col = index % gridWidth;
  return { row, col, index };
}

export async function updateIconList(
  txtPath: string,
  iconName: string
): Promise<void> {
  const config = await parseIconList(txtPath);
  
  // Check if icon already exists
  if (config.icons.includes(iconName)) {
    return; // Don't add duplicate
  }
  
  // Calculate DDS dimensions from grid
  const ddsWidth = config.gridWidth * config.iconWidth;
  const ddsHeight = config.gridHeight * config.iconHeight;
  
  const newContent = [
    config.iconWidth.toString(),
    config.iconHeight.toString(),
    ddsWidth.toString(),
    ddsHeight.toString(),
    ...config.icons,
    iconName
  ].join('\n');
  
  await writeFile(txtPath, newContent, 'utf-8');
}

export async function ensureDefaultIcon(txtPath: string): Promise<boolean> {
  // Check if 0_0.dds exists, if not add it as first icon
  const config = await parseIconList(txtPath);
  
  if (!config.icons.includes('0_0.dds')) {
    // Add 0_0.dds as first icon
    const ddsWidth = config.gridWidth * config.iconWidth;
    const ddsHeight = config.gridHeight * config.iconHeight;
    
    const newContent = [
      config.iconWidth.toString(),
      config.iconHeight.toString(),
      ddsWidth.toString(),
      ddsHeight.toString(),
      '0_0.dds',
      ...config.icons
    ].join('\n');
    
    await writeFile(txtPath, newContent, 'utf-8');
    return true; // Icon was added
  }
  
  return false; // Icon already exists
}

