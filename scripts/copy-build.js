import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

const distDir = join(process.cwd(), 'dist');
const publicDir = join(process.cwd(), 'public');
const assetsDir = join(publicDir, 'assets');

// dist 폴더가 없으면 에러
if (!existsSync(distDir)) {
  console.error('dist 폴더가 없습니다. 빌드를 먼저 실행하세요.');
  process.exit(1);
}

// public/assets 폴더가 없으면 생성
if (!existsSync(assetsDir)) {
  mkdirSync(assetsDir, { recursive: true });
}

// dist의 내용을 public으로 복사 (assets 폴더는 제외)
console.log('빌드 결과를 public 폴더로 복사 중...');

try {
  // dist 폴더의 모든 파일/폴더 복사
  const distFiles = readdirSync(distDir);
  
  distFiles.forEach(file => {
    const srcPath = join(distDir, file);
    const destPath = join(publicDir, file);
    
    // assets 폴더는 특별 처리 (병합)
    if (file === 'assets') {
      console.log('assets 폴더 병합 중...');
      const distAssetsDir = srcPath;
      const publicAssetsDir = assetsDir;
      
      // dist/assets의 파일들을 public/assets로 복사 (기존 파일은 덮어쓰지 않음)
      if (existsSync(distAssetsDir)) {
        const distAssetsFiles = readdirSync(distAssetsDir);
        distAssetsFiles.forEach(assetFile => {
          const srcAssetPath = join(distAssetsDir, assetFile);
          const destAssetPath = join(publicAssetsDir, assetFile);
          
          // 빌드된 파일들(JS, CSS 등)은 복사, 정적 파일들(PDF, PNG 등)은 보존
          const shouldOverwrite = assetFile.endsWith('.js') || 
                                  assetFile.endsWith('.css') || 
                                  assetFile.endsWith('.map');
          
          if (shouldOverwrite || !existsSync(destAssetPath)) {
            cpSync(srcAssetPath, destAssetPath);
            console.log(`  복사됨: assets/${assetFile}`);
          } else {
            console.log(`  보존됨: assets/${assetFile}`);
          }
        });
      }
      return;
    }
    
    // pdf.worker.min.js는 보존
    if (file === 'pdf.worker.min.js' && existsSync(destPath)) {
      console.log('pdf.worker.min.js는 보존합니다.');
      return;
    }
    
    // 나머지 파일/폴더 복사
    const stat = statSync(srcPath);
    if (stat.isDirectory()) {
      cpSync(srcPath, destPath, { recursive: true });
    } else {
      cpSync(srcPath, destPath);
    }
    console.log(`복사됨: ${file}`);
  });
  
  console.log('빌드 복사 완료!');
} catch (error) {
  console.error('복사 중 오류 발생:', error);
  process.exit(1);
}
