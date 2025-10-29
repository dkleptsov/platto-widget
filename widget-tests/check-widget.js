#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Проверка настроек виджета...\n');

// Проверка файлов виджета
const widgetDir = path.join(__dirname, 'dist', 'widget');
const requiredFiles = ['chat-widget.iife.js', 'widget.css'];

console.log('📁 Проверка файлов виджета:');
requiredFiles.forEach(file => {
  const filePath = path.join(widgetDir, file);
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    console.log(`✅ ${file} (${(stats.size / 1024).toFixed(1)} KB)`);
  } else {
    console.log(`❌ ${file} - НЕ НАЙДЕН`);
  }
});

// Проверка переменных окружения
console.log('\n🌍 Переменные окружения:');
const allowedOrigins = process.env.ALLOWED_ORIGINS;
if (allowedOrigins) {
  console.log(`✅ ALLOWED_ORIGINS: ${allowedOrigins}`);
} else {
  console.log('⚠️  ALLOWED_ORIGINS не установлена (разрешены все домены)');
}

const openaiKey = process.env.OPENAI_API_KEY;
if (openaiKey) {
  console.log(`✅ OPENAI_API_KEY: ${openaiKey.substring(0, 10)}...`);
} else {
  console.log('❌ OPENAI_API_KEY не установлена');
}

// Проверка портов
const port = process.env.PORT || '5000';
console.log(`✅ PORT: ${port}`);

console.log('\n📋 Инструкции для встраивания:');
console.log('1. Соберите виджет: npm run build:widget');
console.log('2. Запустите сервер: npm start');
console.log('3. Добавьте на сайт:');
console.log(`   <link rel="stylesheet" href="https://ваш-домен/widget.css">`);
console.log(`   <script src="https://ваш-домен/widget.js" data-api-url="https://ваш-домен"></script>`);