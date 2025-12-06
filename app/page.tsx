import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center space-y-8 max-w-2xl">
        <h1 className="text-6xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
          Smiski Commits
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300">
          Turn your GitHub commits into presents! 🎁
        </p>
        <p className="text-lg text-gray-500 dark:text-gray-400">
          Sign in with GitHub and unwrap a new Smiski character for every commit you make!
        </p>
        <div className="flex gap-4 justify-center">
          <Link 
            href="/dashboard"
            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
          >
            Get Started
          </Link>
        </div>
      </div>
    </main>
  );
}


