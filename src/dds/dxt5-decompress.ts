/**
 * Decompress DXT5 format to RGBA
 */

export function decompressDXT5(width: number, height: number, compressedData: Buffer): Buffer {
  const blockWidth = Math.ceil(width / 4);
  const blockHeight = Math.ceil(height / 4);
  const rgbaData = Buffer.alloc(width * height * 4);

  for (let blockY = 0; blockY < blockHeight; blockY++) {
    for (let blockX = 0; blockX < blockWidth; blockX++) {
      const blockOffset = (blockY * blockWidth + blockX) * 16;
      if (blockOffset + 16 > compressedData.length) break;

      const block = compressedData.subarray(blockOffset, blockOffset + 16);
      decompressDXT5Block(block, rgbaData, blockX * 4, blockY * 4, width);
    }
  }

  return rgbaData;
}

function decompressDXT5Block(block: Buffer, rgbaData: Buffer, x: number, y: number, width: number): void {
  // Decompress alpha (first 8 bytes)
  const alpha0 = block.readUInt8(0);
  const alpha1 = block.readUInt8(1);
  
  // Calculate alpha values
  const alphas: number[] = [alpha0, alpha1];
  if (alpha0 > alpha1) {
    alphas.push(Math.floor((6 * alpha0 + 1 * alpha1) / 7));
    alphas.push(Math.floor((5 * alpha0 + 2 * alpha1) / 7));
    alphas.push(Math.floor((4 * alpha0 + 3 * alpha1) / 7));
    alphas.push(Math.floor((3 * alpha0 + 4 * alpha1) / 7));
    alphas.push(Math.floor((2 * alpha0 + 5 * alpha1) / 7));
    alphas.push(Math.floor((1 * alpha0 + 6 * alpha1) / 7));
  } else {
    alphas.push(Math.floor((4 * alpha0 + 1 * alpha1) / 5));
    alphas.push(Math.floor((3 * alpha0 + 2 * alpha1) / 5));
    alphas.push(Math.floor((2 * alpha0 + 3 * alpha1) / 5));
    alphas.push(Math.floor((1 * alpha0 + 4 * alpha1) / 5));
    alphas.push(0);
    alphas.push(255);
  }

  // Read alpha indices (48 bits = 6 bytes, 3 bits per pixel)
  // Unpack from bytes 2-7
  const alphaIndices: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;
  
  for (let i = 0; i < 6; i++) {
    const byte = block.readUInt8(2 + i);
    bitBuffer |= (byte << bitCount);
    bitCount += 8;
    
    while (bitCount >= 3 && alphaIndices.length < 16) {
      alphaIndices.push(bitBuffer & 0x7);
      bitBuffer >>= 3;
      bitCount -= 3;
    }
  }

  // Decompress color (last 8 bytes, DXT1 style)
  const color0 = block.readUInt16LE(8);
  const color1 = block.readUInt16LE(10);
  const colorIndices = block.readUInt32LE(12);

  // Convert RGB565 to RGB888
  const r0 = ((color0 >> 11) & 0x1F) * 8;
  const g0 = ((color0 >> 5) & 0x3F) * 4;
  const b0 = (color0 & 0x1F) * 8;

  const r1 = ((color1 >> 11) & 0x1F) * 8;
  const g1 = ((color1 >> 5) & 0x3F) * 4;
  const b1 = (color1 & 0x1F) * 8;

  // Calculate color values
  const colors: number[][] = [
    [r0, g0, b0],
    [r1, g1, b1],
    [
      Math.floor((2 * r0 + r1) / 3),
      Math.floor((2 * g0 + g1) / 3),
      Math.floor((2 * b0 + b1) / 3)
    ],
    [
      Math.floor((r0 + 2 * r1) / 3),
      Math.floor((g0 + 2 * g1) / 3),
      Math.floor((b0 + 2 * b1) / 3)
    ]
  ];

  // Decompress pixels
  for (let py = 0; py < 4; py++) {
    for (let px = 0; px < 4; px++) {
      const pixelX = x + px;
      const pixelY = y + py;
      
      if (pixelX >= width || pixelY >= Math.ceil(rgbaData.length / (width * 4))) {
        continue;
      }

      const pixelIndex = (pixelY * width + pixelX) * 4;
      const blockPixelIndex = py * 4 + px;
      
      // Get alpha index (3 bits per pixel)
      const alphaIndex = alphaIndices[blockPixelIndex] || 0;
      
      // Get color index (2 bits per pixel)
      const colorIndex = (colorIndices >> (blockPixelIndex * 2)) & 0x3;
      
      const color = colors[colorIndex];
      rgbaData[pixelIndex] = color[0];     // R
      rgbaData[pixelIndex + 1] = color[1]; // G
      rgbaData[pixelIndex + 2] = color[2]; // B
      rgbaData[pixelIndex + 3] = alphas[alphaIndex]; // A
    }
  }
}

