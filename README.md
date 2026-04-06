# SyncPro - Professional Appointment Booking Platform

SyncPro is a modern, high-performance appointment booking application built with React Native and Supabase. Designed for 2026 production standards, SyncPro provides a seamless experience for finding and scheduling professional services across various industries.

## 🚀 Key Features

- **Modern UI/UX**: Professional-grade design with a rich indigo-violet theme, smooth animations, and intuitive navigation.
- **Real-Time Booking**: Fully integrated with Supabase for instant appointment scheduling and status updates.
- **Dynamic Search**: High-performance search to find professionals by name, specialty, or category.
- **Appointment Management**: Detailed tracking of upcoming, past, and cancelled appointments.
- **Provider Insights**: Robust professional profiles featuring ratings, experience, location, and price ranges.
- **Profile Customization**: Comprehensive user profiles with avatar uploads and real-time updates.

## 🛠 Tech Stack

- **Frontend**: React Native with Expo (SDK 51+)
- **Backend & Auth**: Supabase (PostgreSQL)
- **State Management**: Redux Toolkit
- **Icons & UI**: Expo Icons (Ionicons) + Animated API
- **Deployment**: EAS (Expo Application Services)

## 📦 Getting Started

### Prerequisites

- Node.js (v18+)
- Expo Go (on your mobile device)
- Supabase Project

### Installation

1. Clone the repository:
   ```bash
   git clone git@github.com:AmrikSingh1/SyncPro.git
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory and add your Supabase credentials.

4. Start the development server:
   ```bash
   npx expo start
   ```

## 📱 Building for Production

To generate an Android APK:

1. Login to your Expo account:
   ```bash
   npx eas login
   ```

2. Run the build command:
   ```bash
   npx eas build --platform android --profile preview --local
   ```

## 📄 License

Built with ❤ as a production-level modernization by SyncPro.
