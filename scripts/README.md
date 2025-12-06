# Image Downloader

This script downloads images from divs with the class `centered-image-holder` and names them based on the `<h5>` title within each div.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Edit `download.js` and add your URLs to the `URLS` array:

```javascript
const URLS = [
  "https://your-website.com/page1",
  "https://your-website.com/page2",
  // Add more URLs...
];
```

## Usage

Run the script:

```bash
npm start
```

Or directly:

```bash
node download.js
```

Images will be downloaded to the `downloaded_images/` folder.

## Features

- Downloads images from multiple URLs
- Names files based on the `<h5>` title in each `centered-image-holder` div
- Sanitizes filenames to remove invalid characters
- Handles both HTTP and HTTPS URLs
- Preserves original file extensions
- Shows progress for each download
