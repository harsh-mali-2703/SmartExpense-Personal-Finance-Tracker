# SmartExpense

SmartExpense is a full-stack personal finance tracker built with Next.js. It helps users record income and expenses, review financial activity, and understand spending trends through a visual dashboard.

## Features

- User registration and login with JWT-based authentication
- Secure password hashing with `bcryptjs`
- Optional profile image upload through Cloudinary
- Add and manage income transactions
- Add and manage expense transactions by category
- Dashboard summaries and income/expense charts
- MongoDB persistence through Mongoose
- Responsive interface built with Tailwind CSS and React Icons

## Tech Stack

- Next.js 16 with the App Router
- React 19
- MongoDB and Mongoose
- JWT and bcryptjs
- Cloudinary
- Tailwind CSS 4

## Getting Started

### Prerequisites

- Node.js 20 or later
- A MongoDB database, local or hosted through MongoDB Atlas
- A Cloudinary account for profile image uploads

### Installation

1. Clone the repository and enter the project directory:

	```bash
	git clone https://github.com/<your-username>/smartexpense.git
	cd smartexpense
	```

2. Install dependencies:

	```bash
	npm install
	```

3. Create a `.env.local` file in the project root:

	```env
	MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
	JWT_SECRET=replace-with-a-long-random-secret
	CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
	CLOUDINARY_API_KEY=your-cloudinary-api-key
	CLOUDINARY_API_SECRET=your-cloudinary-api-secret
	```

	Keep `.env.local` private and never commit real credentials to GitHub.

4. Start the development server:

	```bash
	npm run dev
	```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |

## Application Routes

- `/` - SmartExpense home page
- `/signup` - Create an account and upload a profile image
- `/login` - Sign in
- `/dashboard` - View financial summaries and charts
- `/income` - Add and review income
- `/expense` - Add and review expenses

## API Routes

- `POST /api/signup` - Register a user
- `POST /api/login` - Authenticate a user
- `POST /api/logout` - Log out the current user
- `GET/POST /api/transactions` - Retrieve or create transactions
- `DELETE /api/transactions/:id` - Delete a transaction
- `POST /api/upload` - Upload a profile image to Cloudinary

## Production Build

Run the production checks locally with:

```bash
npm run lint
npm run build
npm start
```

The application can be deployed to platforms that support Next.js, such as Vercel. Add the same environment variables from `.env.local` to the deployment platform before starting the app.

## License

This project is currently available without a specified open-source license. Add a license file before accepting external contributions or defining reuse permissions.
