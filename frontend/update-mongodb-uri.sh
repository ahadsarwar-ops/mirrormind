#!/bin/bash
echo "=========================================="
echo "MongoDB Connection String Setup"
echo "=========================================="
echo ""
echo "To get your MongoDB Atlas connection string:"
echo "1. Go to: https://cloud.mongodb.com"
echo "2. Click 'Connect' on your cluster"
echo "3. Choose 'Connect your application'"
echo "4. Copy the connection string"
echo ""
echo "The connection string should look like:"
echo "mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?appName=..."
echo ""
read -p "Paste your MongoDB connection string here: " MONGODB_URI

# Extract database name if not present
if [[ ! "$MONGODB_URI" == *"/mirrormind"* ]]; then
  # Add /mirrormind before the ? if it exists, or at the end
  if [[ "$MONGODB_URI" == *"?"* ]]; then
    MONGODB_URI="${MONGODB_URI//\?/\/mirrormind?}"
  else
    MONGODB_URI="${MONGODB_URI}/mirrormind"
  fi
fi

# Ensure retryWrites parameter
if [[ ! "$MONGODB_URI" == *"retryWrites"* ]]; then
  if [[ "$MONGODB_URI" == *"?"* ]]; then
    MONGODB_URI="${MONGODB_URI}&retryWrites=true&w=majority"
  else
    MONGODB_URI="${MONGODB_URI}?retryWrites=true&w=majority"
  fi
fi

# Update .env.local
if [ -f .env.local ]; then
  # Use sed to replace MONGODB_URI line
  if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s|MONGODB_URI=.*|MONGODB_URI=$MONGODB_URI|" .env.local
  else
    # Linux
    sed -i "s|MONGODB_URI=.*|MONGODB_URI=$MONGODB_URI|" .env.local
  fi
  echo ""
  echo "✅ Updated .env.local with your MongoDB connection string!"
  echo ""
  echo "Updated MONGODB_URI:"
  echo "$MONGODB_URI" | sed 's/:[^:@]*@/:****@/'
  echo ""
  echo "⚠️  Important: Make sure your IP address is whitelisted in MongoDB Atlas:"
  echo "   Network Access → Add IP Address → Allow Access from Anywhere (for dev)"
else
  echo "❌ .env.local file not found!"
fi
