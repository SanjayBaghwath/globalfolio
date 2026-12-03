# Globalfolio — Full-Stack CRUD Web Application

## Project Overview
Globalfolio is a full-stack web application built for **Lab Experiment -10** in **Full Stack Development**. It provides a web interface and backend logic to manage records using **CRUD (Create, Read, Update, Delete)** operations with **Git** version control across branches.

- **Repository:** `https://github.com/SanjayBaghwath/globalfolio`
- **Project Domain:** `[e.g., Portfolio / Content / Record Management]`[cite: 4]

## Tech Stack & Project Structure
Based on the repository layout, the project uses Python/Django along with frontend web technologies[cite: 4]:

- **Backend & Framework:** Python, Django (`manage.py`, `globalfolio_project/`)[cite: 4]
- **Frontend:** HTML, CSS, JavaScript (`portfolio/` templates, static assets, and `media/profile_images/`)[cite: 4]
- **Database:** SQLite (`db.sqlite3`)[cite: 4]
- **Dependencies:** `requirements.txt`[cite: 4]

```text
globalfolio/
├── globalfolio_project/   # Project settings, URLs, and WSGI/ASGI configuration
├── media/
│   └── profile_images/    # Uploaded profile images
├── portfolio/             # Main application (models, views, forms, templates, routes)
├── db.sqlite3             # Local SQLite database
├── manage.py              # Django management script
├── requirements.txt       # Python package dependencies
└── README.md              # Project documentation
