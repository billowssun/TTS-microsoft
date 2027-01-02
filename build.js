const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, 'dist');

if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
}

['index.html', '404.html', 'style.css', 'script.js', 'lock.js', 'favicon.svg', '_headers'].forEach(function(file) {
    var src = path.join(__dirname, file);
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(distDir, file));
    }
});

console.log('Build complete.');
