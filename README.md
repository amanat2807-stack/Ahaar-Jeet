# Ahaar-Jeet
Ahaar-Jeet — Intelligent Food Waste Reduction and Redistribution Platform

Live Website: https://ahaar-jeet.vercel.app/

Ahaar-Jeet is a web-based civic impact platform built with React and Vite.js that connects surplus food from hostels, restaurants, event venues, and households with shelters, community kitchens, and individuals experiencing food insecurity before edible meals go to waste.

Problem Statement & Vision

Every day, significant quantities of safe, freshly cooked food are discarded by college hostels, restaurants, and households, while millions of people struggle to afford a single nutritious meal. Ahaar-Jeet bridges this gap by offering a fast, dignified, and organized redistribution workflow—ensuring surplus meals reach shelters, NGOs, and community members who need a meal in time.

Key Features

True Multi-Page Navigation: Dedicated routes for Home, Share Surplus Food, Available Food Feed, Impact & Waste Reality, and FAQs & Enquiry for a clean, distraction-free user experience.

Surplus Food Logging with Photo Preview: Donors can log excess meals in seconds by uploading a real photo of the food, specifying serving count, safe pickup window, locality, and confirming a 3-point hygiene and freshness checklist.

Smart Surplus Estimator: A built-in helper for hostel messes and event organizers to calculate estimated leftover servings based on expected versus actual headcount.

Dietary, Allergen & Urgency Filters: Clear Pure Veg and Non-Veg indicators alongside optional tags (Mild Spice, Contains Nuts, Dairy-Free, Jain-Friendly), source type filters (Hostel, Restaurant, Household), and urgent pickup countdowns.

Two-Way Community Coordination: Recipients or shelters can claim meals directly, or nearby volunteers can step in to deliver batches to community kitchens—generating a 4-digit pickup code pass for smooth handoffs.

Impact & Appreciation Summary: Displays global and local food waste statistics alongside a personalized appreciation card (with a printable/downloadable summary) whenever a user logs or delivers food.

FAQs & Enquiry Portal: Answers common questions around food safety, Veg/Non-Veg separation, and participation rules, paired with a working enquiry form for donors, shelters, and volunteers.

Tech Stack

Frontend: React, JavaScript (ES6+), CSS

Routing: React Router (react-router-dom)

Build Tool: Vite.js

Hosting & Continuous Deployment: Vercel

Project Structure

├── public/                 # Static assets
├── src/
│   ├── components/         # Shared Navbar, Footer, Cards, and Modals
│   ├── pages/              # Home, Donate, Feed, Impact, and FAQ/Enquiry pages
│   ├── data/               # Sample surplus listings and impact data
│   ├── App.jsx             # Route configuration and shared state
│   └── main.jsx            # Application entry point
├── index.html              # Root HTML template
├── vercel.json             # SPA rewrite rules for client-side routing
├── package.json            # Dependencies and scripts
└── README.md               # Project documentation


Getting Started Locally

Clone the repository:

git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name


Install dependencies:

npm install


Start the development server:

npm run dev


Build for production:

npm run build


Deployment

This project is deployed on Vercel with automatic GitHub integration and SPA rewrite rules configured via vercel.json so all client-side routes load seamlessly on refresh.

Visit the live deployment at https://ahaar-jeet.vercel.app/.
