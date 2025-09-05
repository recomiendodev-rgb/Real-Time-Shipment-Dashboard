#!/bin/bash

echo "🚀 Setting up Shipment Dashboard..."

# Check if yarn is installed
if ! command -v yarn &> /dev/null; then
    echo "❌ Yarn is not installed. Please install yarn first:"
    echo "   npm install -g yarn"
    echo "   or visit https://yarnpkg.com/getting-started/install"
    exit 1
fi

# Install all dependencies using yarn workspaces
echo "📦 Installing all dependencies..."
yarn install

# Create environment file
echo "🔧 Creating environment file..."
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Set up your Supabase project and get your database URL"
echo "2. Update backend/.env with your Supabase credentials and DATABASE_URL"
echo "3. Update frontend/.env with your Supabase credentials and API_BASE_URL"
echo "4. Run 'yarn migration:run' to set up the database"
echo "5. Run 'yarn dev' to start both servers"
echo ""
echo "Happy coding! 🎉"
