#!/bin/bash

# Health Medication Manager - Supabase Setup Script
# This script sets up the database schema and RLS policies

set -e

echo "🚀 Setting up Supabase for Health Medication Manager..."

# Check if .env exists
if [ ! -f .env ]; then
  echo "❌ Error: .env file not found!"
  echo "📝 Please create .env file from .env.example"
  exit 1
fi

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
  echo "❌ Error: DATABASE_URL not set in .env"
  exit 1
fi

echo "📊 Running Prisma migrations..."
npx prisma migrate deploy

echo "🔐 Setting up Row Level Security policies..."
psql "$DATABASE_URL" -f supabase/setup.sql

echo "✅ Supabase setup complete!"
echo ""
echo "Next steps:"
echo "1. Go to Supabase Dashboard > Authentication > Providers"
echo "2. Enable Email provider"
echo "3. Enable Google OAuth (optional)"
echo "4. Enable Apple OAuth (optional)"
echo "5. Configure email templates"
echo ""
echo "🎉 Your database is ready!"
