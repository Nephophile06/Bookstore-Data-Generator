# 📚 Bookstore Data Generator

A full-stack, responsive web application for generating, browsing, and exporting **deterministic, realistic fake bookstore test data**. Built with a **React 19** frontend and an **Express.js (v5)** backend.

---

## 🌟 Overview & Concept

The **Bookstore Data Generator** is designed to generate pseudo-random, realistic book catalogs on-the-fly. Rather than using static mock data or completely erratic random data, it utilizes a **deterministic pseudo-random number generator (PRNG)**. By binding a custom seed with pagination indices, the application ensures that the exact same sequence of books, authors, publishers, reviews, and covers will be generated every time for any given seed and locale.

---

## ✨ Features & Capabilities

### 1. 🎲 Deterministic PRNG & Seeding
- **Reproducible Data**: Uses `seedrandom` to combine the user-defined seed with page number and item offset (`${seed}-${page}-${index}`). The same seed always produces identical books in the exact same order.
- **Custom or Random Seed**: Enter any numerical seed manually or click the **Randomize Seed (🔀)** button to instantly generate a new 7-digit seed.
- **Numeric Sanitization**: Automatically filters out non-digit characters to keep seed values clean and consistent.

### 2. 🌐 Multi-Region Localization (i18n Support)
Supports 3 distinct locales via `@faker-js/faker`:
- **English (US)** (`en`): Generates English catchphrase titles, realistic names, and technical/hacker phrase book reviews.
- **German (Germany)** (`de`): Generates German adjective-noun titles, native author names, and grammatically structured German review sentences.
- **Japanese (Japan)** (`ja`): Generates Japanese titles, Kanji/Kana author names, and Japanese lorem-based reviews.

### 3. ⚖️ Probabilistic Fractional Averages
- **Avg. Likes (Slider 0 – 10, step 0.1)**: Set desired average likes per book.
- **Avg. Reviews (Number input 0 – 10, step 0.1)**: Set desired average reviews per book.
- **Probabilistic Integer Rounding**: If an average is fractional (e.g., `3.7`), the backend generates the floor value (`3`) and probabilistically adds `+1` with a probability equal to the fractional portion (`0.7`). Over large sets of books, the true mathematical average matches the configured value precisely.

### 4. 📜 Infinite Scrolling Data Table
- **Virtual Endless Browsing**: Seamlessly fetches and renders books in batches of 20 (`pageSize = 20`) as the user scrolls, powered by `react-infinite-scroll-component`.
- **Request Cancellation**: Utilizes browser `AbortController` in React to cancel pending requests when controls (seed, locale, averages) change rapidly, preventing race conditions.
- **Quick Overview Columns**: Index (`#`), ISBN-13, Title, Author(s), Publisher, Likes badge, and total Review count.

### 5. 📖 Expandable Master-Detail View
- Clicking any row expands an accordion-style book details pane containing:
  - **Dynamic Cover Art**: 250×300 book cover rendered on-the-fly.
  - **Book Metadata**: Title, format badge ("Paperback"), primary author, and publishing house.
  - **Likes Count**: Distinct styled badge showing total likes for this book.
  - **Customer Reviews**: List of authentic-looking reviews displaying the review body and reviewer name. Shows "No reviews" when count is 0.

### 6. 🎨 Dynamic Server-Side Canvas Cover Generator
- **Node-Canvas Rendering**: The backend dynamically draws book covers using HTML5 Canvas (`canvas` package) and streams them directly as PNG images (`image/png`).
- **Deterministic Color Schemes**: Selects from 5 curated pastel background colors deterministically hashed from the book's title.
- **Auto Text-Wrapping & Typography**: Automatically splits long titles across lines and renders italicized author names with a neat framed border.

### 7. 📤 CSV Export with UTF-8 BOM
- **Client-Side Export**: Powered by `PapaParse`, allowing users to download currently displayed books as a `.csv` file.
- **Excel-Compatible UTF-8 BOM**: Prepends the Byte Order Mark (`\uFEFF`) so international characters (German umlauts like ä/ö/ü, Japanese Kanji/Hiragana/Katakana) open properly in Microsoft Excel without encoding errors.
- **Contextual File Naming**: Generates clear filenames based on active parameters: `books_data_<seed>_<locale>.csv`.

### 8. 📱 PWA Ready & Responsive UI
- Progressive Web App setup with Service Worker caching (`serviceWorkerRegistration.js` and custom `service-worker.js`).
- Fully responsive design using modern CSS custom properties (variables), adapting seamlessly from widescreen desktops to mobile screens.

---

## 🛠️ Tech Stack

### Frontend
- **React 19**
- **react-infinite-scroll-component** (Infinite scrolling)
- **PapaParse** (In-browser CSV parsing & unparsing)
- **CRA PWA Template** (Workbox service worker)

### Backend
- **Node.js** & **Express 5**
- **@faker-js/faker** (v9 localization: `fakerEN`, `fakerDE`, `fakerJA`)
- **seedrandom** (Predictable, seeded pseudo-random number generator)
- **canvas (node-canvas)** (Procedural server-side 2D image rendering)
- **cors** (Cross-origin resource sharing)

---

## 📁 Project Structure

```
Bookstore-Data-Generator/
├── server.js                     # Express backend server (APIs + static build hosting)
├── package.json                  # Root dependencies & build scripts
├── README.md                     # Documentation
├── .gitignore                    # Git ignore rules
└── frontend/                     # React Single Page Application
    ├── package.json              # Frontend dependencies
    ├── public/
    │   ├── index.html            # Main HTML template
    │   ├── manifest.json         # PWA Web App Manifest
    │   └── favicon.ico
    └── src/
        ├── App.js                # Core UI: Controls, BookTable, BookDetails, InfiniteScroll
        ├── App.css               # Modern CSS with custom properties & responsive media queries
        ├── index.js              # React root entry point
        ├── service-worker.js     # Custom Workbox PWA service worker
        └── serviceWorkerRegistration.js # PWA lifecycle helper
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v16+ (v18 or v20 LTS recommended)
- **npm**: v8+
- *(Optional on Linux/macOS)*: Build tools for `node-canvas` (e.g., `build-essential`, `libcairo2-dev`, `libpango1.0-dev`). Prebuilt binaries exist for Windows.

### Installation

1. **Clone the repository:**
   ```sh
   git clone https://github.com/Nephophile06/Bookstore-Data-Generator.git
   cd Bookstore-Data-Generator
   ```

2. **Install Root & Backend Dependencies:**
   ```sh
   npm install
   ```

3. **Install Frontend Dependencies & Build:**
   ```sh
   npm run build
   ```
   *(This navigates into `frontend/`, runs `npm install`, and builds the static assets).*

---

### Running the Application

#### Production Mode (Full-Stack on Single Port)
Start the Express server which serves both the REST API endpoints and the React frontend:
```sh
npm start
```
Open your browser at: **[http://localhost:4000](http://localhost:4000)**

#### Development Mode

- **Run Backend only:**
  ```sh
  npm run dev
  ```
  Backend runs on `http://localhost:4000`.

- **Run Frontend only:**
  ```sh
  cd frontend
  npm start
  ```
  Frontend development server runs on `http://localhost:3000`.

> **Note on API Configuration:** In `frontend/src/App.js`, `API_URL` is configured by default to point to the hosted backend (`https://bookstore-data-generator-backend.onrender.com`). When developing locally offline, you can change `API_URL` to `http://localhost:4000`.

---

## 📡 API Reference

### 1. `GET /locales`
Returns the list of supported locales.

- **Response:**
  ```json
  [
    { "code": "en", "label": "English (US)" },
    { "code": "de", "label": "German (Germany)" },
    { "code": "ja", "label": "Japanese (Japan)" }
  ]
  ```

---

### 2. `GET /books`
Generates a deterministic paginated list of books.

- **Query Parameters:**
  | Parameter | Type | Default | Description |
  | :--- | :--- | :--- | :--- |
  | `locale` | `string` | `en` | Locale code (`en`, `de`, `ja`) |
  | `seed` | `string` | `42` | Base seed string for deterministic PRNG |
  | `avgLikes` | `number` | `3.7` | Target average likes per book (0 – 10) |
  | `avgReviews` | `number` | `4.7` | Target average reviews per book (0 – 10) |
  | `page` | `number` | `1` | Page number (1-based index) |
  | `pageSize` | `number` | `20` | Number of items per page |

- **Sample Response:**
  ```json
  {
    "books": [
      {
        "index": 1,
        "isbn": "9781234567890",
        "title": "Synchronised scalable capacity",
        "authors": ["John Doe", "Jane Smith"],
        "publisher": "Acme Publishing",
        "likes": 4,
        "reviews": [
          {
            "author": "Alice Johnson",
            "text": "If we navigate the interface, we can get to the SSL card through the multi-byte TCP bandwidth!"
          }
        ]
      }
    ]
  }
  ```

---

### 3. `GET /cover`
Generates an on-the-fly 250×300 PNG image representing the book cover.

- **Query Parameters:**
  | Parameter | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `title` | `string` | Yes | Title of the book |
  | `author` | `string` | No | Primary author name |

- **Response:**
  - Content-Type: `image/png` (Binary stream)

---

## 📄 License
This project is open-source and available under the [ISC License](LICENSE).
