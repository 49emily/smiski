const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");

// Add your URLs here
const URLS = [
  "https://smiski.com/e/products/birthday-series/",
  "https://smiski.com/e/products/sunday-series/",
  "https://smiski.com/e/products/hippers-series/",
  "https://smiski.com/e/products/moving-series/",
  "https://smiski.com/e/products/exercising-series/",
  "https://smiski.com/e/products/dressing-series/",
  "https://smiski.com/e/products/work-series/",
  "https://smiski.com/e/products/museumseries/",
  "https://smiski.com/e/products/cheerseries/",
  "https://smiski.com/e/products/yoga-series/",
  "https://smiski.com/e/products/bed-series/",
  "https://smiski.com/e/products/living/",
  "https://smiski.com/e/products/bath-series/",
  "https://smiski.com/e/products/toilet-series/",
  "https://smiski.com/e/products/series-4/",
  "https://smiski.com/e/products/series-3/",
  "https://smiski.com/e/products/series-2/",
  "https://smiski.com/e/products/series-1/",

  // Add more URLs as needed
];

// Sanitize filename to remove invalid characters
function sanitizeFilename(filename) {
  return filename
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "") // Remove invalid characters
    .replace(/\s+/g, "_") // Replace spaces with underscores
    .trim();
}

// Download a single image
function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith("https") ? https : http;
    const file = fs.createWriteStream(filepath);

    protocol
      .get(url, (response) => {
        if (response.statusCode !== 200) {
          reject(new Error(`Failed to download: ${response.statusCode}`));
          return;
        }

        response.pipe(file);

        file.on("finish", () => {
          file.close();
          resolve();
        });

        file.on("error", (err) => {
          fs.unlink(filepath, () => {}); // Delete partial file
          reject(err);
        });
      })
      .on("error", (err) => {
        fs.unlink(filepath, () => {}); // Delete partial file
        reject(err);
      });
  });
}

// Get file extension from URL
function getExtension(url) {
  const urlPath = new URL(url).pathname;
  const ext = path.extname(urlPath);
  return ext || ".jpg"; // Default to .jpg if no extension found
}

// Extract folder name from URL
function getFolderNameFromUrl(url) {
  const urlObj = new URL(url);
  const pathParts = urlObj.pathname.split("/").filter((part) => part);
  // Get the last meaningful part of the path (e.g., "birthday-series")
  const folderName = pathParts[pathParts.length - 1];
  return sanitizeFilename(folderName) || "default";
}

async function downloadImagesFromUrl(page, url, baseDownloadDir) {
  console.log(`\nProcessing: ${url}`);

  try {
    // Create a specific folder for this URL
    const folderName = getFolderNameFromUrl(url);
    const downloadDir = path.join(baseDownloadDir, folderName);

    if (!fs.existsSync(downloadDir)) {
      fs.mkdirSync(downloadDir, { recursive: true });
    }

    console.log(`  Saving to folder: ${folderName}/`);

    await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });

    // Extract image data (URL and title from h5)
    const imageData = await page.evaluate(() => {
      const holders = document.querySelectorAll(".centered-image-holder");
      return Array.from(holders)
        .map((holder) => {
          const img = holder.querySelector("img");
          const h5 = holder.querySelector("h5");
          return {
            url: img ? img.src : null,
            title: h5 ? h5.textContent.trim() : null,
          };
        })
        .filter((data) => data.url !== null);
    });

    console.log(`  Found ${imageData.length} images`);

    // Download each image
    for (let i = 0; i < imageData.length; i++) {
      const { url: imgUrl, title } = imageData[i];

      // Generate filename
      let filename;
      if (title) {
        const sanitized = sanitizeFilename(title);
        const ext = getExtension(imgUrl);
        filename = sanitized + ext;
      } else {
        const ext = getExtension(imgUrl);
        filename = `image_${i + 1}${ext}`;
      }

      const filepath = path.join(downloadDir, filename);

      try {
        await downloadImage(imgUrl, filepath);
        console.log(`    ✓ Downloaded: ${filename}`);
      } catch (err) {
        console.error(`    ✗ Failed to download ${filename}: ${err.message}`);
      }
    }
  } catch (err) {
    console.error(`  Error processing ${url}: ${err.message}`);
  }
}

async function main() {
  // Create base download directory
  const baseDownloadDir = path.join(__dirname, "downloaded_images");
  if (!fs.existsSync(baseDownloadDir)) {
    fs.mkdirSync(baseDownloadDir);
  }

  console.log("Starting browser...");
  const browser = await puppeteer.launch({
    headless: true, // Try old headless mode
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-accelerated-2d-canvas",
      "--disable-gpu",
    ],
    timeout: 60000,
    dumpio: false,
  });

  const page = await browser.newPage();

  // Process each URL
  for (const url of URLS) {
    await downloadImagesFromUrl(page, url, baseDownloadDir);
  }

  await browser.close();

  console.log("\n✓ All done! Images saved to:", baseDownloadDir);
}

// Run the script
main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
