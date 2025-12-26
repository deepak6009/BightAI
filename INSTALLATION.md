# Installation & Setup Guide (Live: https://bightai.com)

## Prerequisites

### Required Software
- **Node.js** v20 or higher
- **npm** (comes with Node.js)

### Required Accounts & API Keys
- **AWS Account** with access to:
  - DynamoDB
  - S3
  - Lambda
  - CloudWatch
- **OpenAI API Key** - Get from https://platform.openai.com
- **Google Gemini API Key** - Get from https://ai.google.dev

## Installation Steps

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/bight-ai-visibility.git
cd bight-ai-visibility
```

### 2. Install Dependencies
```bash
npm install
```

This will install all dependencies listed in `package.json`:
- **Frontend**: React, Vite, TailwindCSS, shadcn/ui, TanStack Query
- **Backend**: Express, TypeScript, Drizzle ORM
- **AI APIs**: OpenAI SDK, Google Generative AI SDK
- **AWS SDKs**: DynamoDB, S3 clients

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# AWS Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
S3_BUCKET_NAME=aeoforbuildthon

# Lambda Analysis (Step Functions)
# URL to trigger Step Functions workflow that orchestrates 5 parallel Lambda functions
# Get this from AWS Step Functions console after deployment
# Format: https://<api-gateway-id>.execute-api.<region>.amazonaws.com/prod/start-analysis
LAMBDA_ANALYSIS_URL=https://your-step-functions-api-url

# AI API Keys
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AIza...

# Database (Optional - DynamoDB is primary)
DATABASE_URL=your_postgres_url_if_needed

# Application
NODE_ENV=development
PORT=5000
```

### 4. Initialize AWS Services

Ensure your DynamoDB tables exist:
- `aeo_users`
- `aeo_scans`
- `aeo_questions`
- `aeo_answers`
- `aeo_summary`
- `aeo_scan_logs`
- `aeo_overall_summary`
- `dashboard_analysis`
- `aeo-recommendations`
- `lambda_answer_analysis`

### 5. Deploy Lambda Functions (Optional for local development)

```bash
cd lambda-functions
./deploy.sh
```

See `lambda-functions/DEPLOYMENT-GUIDE.md` for detailed Lambda setup.

### 6. Start Development Server

```bash
npm run dev
```

Application will be available at: http://localhost:5000

## Build for Production

```bash
npm run build
npm start
```

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, TailwindCSS v4
- **Backend**: Node.js, Express, TypeScript
- **Database**: AWS DynamoDB, S3
- **AI Models**: OpenAI GPT-4o-mini, Google Gemini 2.0 Flash
- **Serverless**: AWS Lambda (5 parallel functions)

## Support

For issues or questions: pvs.deeepak@gmail.com

Visit: https://bightai.com
